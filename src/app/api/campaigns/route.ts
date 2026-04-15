import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { CampaignStatus, UserRole } from "@prisma/client";
import {
  CAMPAIGN_PRICE_USD,
  PLATFORM_FEE_USD,
  TESTER_TOTAL_PAYOUT_USD,
  PAYOUT_PER_TESTER_USD,
  TOTAL_SLOTS,
  MIN_TESTERS,
  RETENTION_DAYS,
} from "@/lib/constants";

const createCampaignSchema = z.object({
  appName: z.string().min(2).max(100),
  appUrl: z.string().url(),
  googleGroupUrl: z.string().url().optional().or(z.literal("")),
  instructions: z.string().max(2000).optional(),
});

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (!user || user.role !== UserRole.DEVELOPER) {
    return NextResponse.json({ error: "Only developers can create campaigns" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = createCampaignSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }

  const { appName, appUrl, googleGroupUrl, instructions } = parsed.data;

  const campaign = await prisma.campaign.create({
    data: {
      ownerId: user.id,
      appName,
      appUrl,
      googleGroupUrl: googleGroupUrl || null,
      instructions: instructions || null,
      totalSlots: TOTAL_SLOTS,
      minTesters: MIN_TESTERS,
      retentionDays: RETENTION_DAYS,
      priceTotal: CAMPAIGN_PRICE_USD,
      platformFee: PLATFORM_FEE_USD,
      testerPayout: TESTER_TOTAL_PAYOUT_USD,
      payoutPerTester: PAYOUT_PER_TESTER_USD,
      status: CampaignStatus.PENDING_PAYMENT,
    },
  });

  const appUrl_ = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: "usd",
          unit_amount: CAMPAIGN_PRICE_USD * 100,
          product_data: {
            name: `ValidApp Campaign — ${appName}`,
            description: `25 tester slots · 14-day retention · Minimum 20 testers guaranteed`,
          },
        },
        quantity: 1,
      },
    ],
    metadata: { campaignId: campaign.id },
    success_url: `${appUrl_}/dev/campaigns/${campaign.id}?payment=success`,
    cancel_url: `${appUrl_}/dev/campaigns/new?payment=cancelled`,
  });

  return NextResponse.json({ checkoutUrl: session.url }, { status: 201 });
}

export async function GET(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") as CampaignStatus | null;

  const campaigns = await prisma.campaign.findMany({
    where: {
      ownerId: user.id,
      ...(status ? { status } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { tasks: true } } },
  });

  return NextResponse.json({ campaigns });
}
