import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { UserRole } from "@prisma/client";

const onboardingSchema = z.object({
  isTester: z.boolean(),
  isDeveloper: z.boolean(),
}).refine((data) => data.isTester || data.isDeveloper, {
  message: "Select at least one role",
});

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = onboardingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }

  const { isTester, isDeveloper } = parsed.data;

  // Primary role: DEVELOPER takes precedence if both selected
  const role = isDeveloper ? UserRole.DEVELOPER : UserRole.TESTER;

  await prisma.user.update({
    where: { clerkId: userId },
    data: { role, isTester, isDeveloper, onboardingDone: true },
  });

  return NextResponse.json({ role });
}
