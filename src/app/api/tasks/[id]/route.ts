import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { TaskStatus } from "@prisma/client";

const updateTaskSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("start") }),
  z.object({
    action: z.literal("submit_proof"),
    verificationCode: z.string().min(1).max(200).optional(),
    notes: z.string().max(500).optional(),
  }),
]);

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const user = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const task = await prisma.testTask.findUnique({
    where: { id },
    include: { proofs: { orderBy: { createdAt: "desc" }, take: 1 } },
  });
  if (!task || task.testerId !== user.id) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }

  const body = await req.json();
  const parsed = updateTaskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }

  const { action } = parsed.data;

  if (action === "start") {
    if (task.status !== TaskStatus.ACCEPTED) {
      return NextResponse.json({ error: "Task already started or not in accepted state" }, { status: 409 });
    }

    const updated = await prisma.testTask.update({
      where: { id },
      data: { status: TaskStatus.IN_PROGRESS, startedAt: new Date() },
    });

    return NextResponse.json({ task: updated });
  }

  if (action === "submit_proof") {
    if (
      task.status !== TaskStatus.IN_PROGRESS &&
      task.status !== TaskStatus.PROOF_SUBMITTED
    ) {
      return NextResponse.json({ error: "Task is not in progress" }, { status: 409 });
    }

    const { verificationCode, notes } = parsed.data;

    await prisma.$transaction([
      prisma.proofOfWork.create({
        data: {
          taskId: id,
          userId: user.id,
          verificationCode: verificationCode ?? null,
          notes: notes ?? null,
        },
      }),
      prisma.testTask.update({
        where: { id },
        data: {
          status: TaskStatus.PROOF_SUBMITTED,
          lastProofAt: new Date(),
        },
      }),
    ]);

    return NextResponse.json({ success: true });
  }
}
