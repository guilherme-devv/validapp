import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { CampaignStatus, TaskStatus } from "@prisma/client";

const acceptTaskSchema = z.object({
  campaignId: z.string().cuid(),
  testerEmail: z.string().email(),
});

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const body = await req.json();
  const parsed = acceptTaskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }

  const { campaignId, testerEmail } = parsed.data;

  const campaign = await prisma.campaign.findUnique({ where: { id: campaignId } });
  if (!campaign || campaign.status !== CampaignStatus.ACTIVE) {
    return NextResponse.json({ error: "Campaign not found or not active" }, { status: 404 });
  }

  const existingTask = await prisma.testTask.findUnique({
    where: { campaignId_testerId: { campaignId, testerId: user.id } },
  });
  if (existingTask) {
    return NextResponse.json({ error: "Already enrolled in this campaign" }, { status: 409 });
  }

  const currentSlots = await prisma.testTask.count({ where: { campaignId } });
  if (currentSlots >= campaign.totalSlots) {
    return NextResponse.json({ error: "Campaign is full" }, { status: 409 });
  }

  const task = await prisma.testTask.create({
    data: {
      campaignId,
      testerId: user.id,
      testerEmail,
      status: TaskStatus.ACCEPTED,
    },
  });

  return NextResponse.json({ task }, { status: 201 });
}

export async function GET(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const tasks = await prisma.testTask.findMany({
    where: { testerId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      campaign: { select: { appName: true, appUrl: true, instructions: true, googleGroupUrl: true } },
      proofs: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  return NextResponse.json({ tasks });
}
