import Stripe from "stripe";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const stripe = new Stripe(
    process.env.STRIPE_SECRET_KEY!
  );

  const body = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!signature) {
    return new NextResponse("Signature manquante", {
      status: 400,
    });
  }

  try {
    const event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );

    console.log("Stripe event:", event.type);

    return NextResponse.json({ received: true });
  } catch {
    return new NextResponse("Webhook invalide", {
      status: 400,
    });
  }
}
