import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import { CampaignStatus, TransactionStatus, TransactionType } from "@prisma/client";
import { CAMPAIGN_PRICE_USD, PAYOUT_PER_TESTER_USD } from "@/lib/constants";
import Stripe from "stripe";

export async function POST(req: NextRequest) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json({ error: "Missing STRIPE_WEBHOOK_SECRET" }, { status: 500 });
  }

  const body = await req.text();
  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const campaignId = session.metadata?.campaignId;
        if (!campaignId) break;

        const campaign = await prisma.campaign.findUnique({ where: { id: campaignId } });
        if (!campaign || campaign.status !== CampaignStatus.PENDING_PAYMENT) break;

        await prisma.$transaction([
          prisma.campaign.update({
            where: { id: campaignId },
            data: {
              status: CampaignStatus.ACTIVE,
              stripePaymentId: session.payment_intent as string,
            },
          }),
          prisma.transaction.create({
            data: {
              userId: campaign.ownerId,
              campaignId: campaign.id,
              type: TransactionType.CAMPAIGN_PAYMENT,
              status: TransactionStatus.COMPLETED,
              amount: CAMPAIGN_PRICE_USD,
              stripePaymentId: session.payment_intent as string,
              description: `Campaign payment: ${campaign.appName}`,
            },
          }),
        ]);
        break;
      }

      case "transfer.created": {
        const transfer = event.data.object as Stripe.Transfer;
        const taskId = transfer.metadata?.taskId;
        if (!taskId) break;

        const task = await prisma.testTask.findUnique({
          where: { id: taskId },
          include: { campaign: true },
        });
        if (!task) break;

        await prisma.transaction.create({
          data: {
            userId: task.testerId,
            campaignId: task.campaignId,
            type: TransactionType.TESTER_PAYOUT,
            status: TransactionStatus.COMPLETED,
            amount: PAYOUT_PER_TESTER_USD,
            stripeTransferId: transfer.id,
            description: `Payout for campaign: ${task.campaign.appName}`,
          },
        });
        break;
      }
    }
  } catch (error) {
    console.error("[stripe-webhook] Error processing event:", event.type, error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
