import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { CampaignStatus, TaskStatus, UserRole } from "@prisma/client";
import { dispatchTesterPayouts } from "@/lib/payouts";

const actionSchema = z.object({
  action: z.enum(["complete", "dispute"]),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();
  const parsed = actionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }

  const user = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const campaign = await prisma.campaign.findUnique({ where: { id } });
  if (!campaign) return NextResponse.json({ error: "Campaign not found" }, { status: 404 });

  // Admin can also resolve disputes
  const isOwner = campaign.ownerId === user.id;
  const isAdmin = user.role === UserRole.ADMIN;

  if (!isOwner && !isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { action } = parsed.data;

  if (action === "complete") {
    if (!isOwner) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    if (campaign.status !== CampaignStatus.IN_PROGRESS && campaign.status !== CampaignStatus.ACTIVE) {
      return NextResponse.json({ error: "Campaign cannot be completed in current state" }, { status: 409 });
    }

    // Count completed testers before finalizing
    const completedCount = await prisma.testTask.count({
      where: { campaignId: id, status: TaskStatus.COMPLETED },
    });

    await prisma.campaign.update({
      where: { id },
      data: { status: CampaignStatus.COMPLETED, completedAt: new Date() },
    });

    if (completedCount > 0) {
      await dispatchTesterPayouts(id);
    }

    return NextResponse.json({ success: true, completedTesters: completedCount });
  }

  if (action === "dispute") {
    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (
      campaign.status !== CampaignStatus.IN_PROGRESS &&
      campaign.status !== CampaignStatus.ACTIVE
    ) {
      return NextResponse.json({ error: "Campaign cannot be disputed in current state" }, { status: 409 });
    }

    await prisma.campaign.update({
      where: { id },
      data: { status: CampaignStatus.UNDER_REVIEW },
    });

    return NextResponse.json({ success: true });
  }
}
