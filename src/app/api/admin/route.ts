import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { CampaignStatus, TaskStatus, TransactionStatus, TransactionType, UserRole } from "@prisma/client";
import { CAMPAIGN_PRICE_USD } from "@/lib/constants";
import { dispatchTesterPayouts } from "@/lib/payouts";

const resolveDisputeSchema = z.object({
  campaignId: z.string().cuid(),
  resolution: z.enum(["approve_testers", "refund_dev"]),
});

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (!user || user.role !== UserRole.ADMIN) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = resolveDisputeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }

  const { campaignId, resolution } = parsed.data;

  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId, status: CampaignStatus.UNDER_REVIEW },
  });
  if (!campaign) {
    return NextResponse.json({ error: "Campaign not found or not under review" }, { status: 404 });
  }

  if (resolution === "approve_testers") {
    // Mark all IN_PROGRESS/PROOF_SUBMITTED tasks as COMPLETED and pay testers
    await prisma.testTask.updateMany({
      where: {
        campaignId,
        status: { in: [TaskStatus.IN_PROGRESS, TaskStatus.PROOF_SUBMITTED, TaskStatus.ACCEPTED] },
      },
      data: { status: TaskStatus.COMPLETED, completedAt: new Date() },
    });

    await prisma.campaign.update({
      where: { id: campaignId },
      data: { status: CampaignStatus.COMPLETED, completedAt: new Date() },
    });

    await dispatchTesterPayouts(campaignId);

    return NextResponse.json({ success: true, resolution: "testers_paid" });
  }

  if (resolution === "refund_dev") {
    await prisma.campaign.update({
      where: { id: campaignId },
      data: { status: CampaignStatus.CANCELLED },
    });

    await prisma.transaction.create({
      data: {
        userId: campaign.ownerId,
        campaignId: campaign.id,
        type: TransactionType.REFUND,
        status: TransactionStatus.PENDING,
        amount: CAMPAIGN_PRICE_USD,
        description: `Dispute refund: ${campaign.appName}`,
      },
    });

    return NextResponse.json({ success: true, resolution: "dev_refunded" });
  }
}

export async function GET(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (!user || user.role !== UserRole.ADMIN) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [userCount, campaignCount, activeCount, disputeCount] = await Promise.all([
    prisma.user.count(),
    prisma.campaign.count(),
    prisma.campaign.count({ where: { status: { in: [CampaignStatus.ACTIVE, CampaignStatus.IN_PROGRESS] } } }),
    prisma.campaign.count({ where: { status: CampaignStatus.UNDER_REVIEW } }),
  ]);

  return NextResponse.json({ userCount, campaignCount, activeCount, disputeCount });
}
