import { NextRequest, NextResponse } from "next/server";

// TODO Milestone 3: Implementar lógica do webhook Stripe
// Webhooks necessários: checkout.session.completed, payment_intent.succeeded,
// transfer.created, account.updated
export async function POST(_req: NextRequest) {
  return NextResponse.json({ received: true });
}
