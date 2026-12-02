import Stripe from "stripe";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const stripe = new Stripe(
      process.env.STRIPE_SECRET_KEY!
    );

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [
        {
          price: process.env.STRIPE_PRICE_ID!,
          quantity: 1,
        },
      ],
      success_url:
        "https://artisanpilot-ai.vercel.app/devis?success=true",
      cancel_url:
        "https://artisanpilot-ai.vercel.app/abonnement",
    });

    return NextResponse.json({
      url: session.url,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Erreur Stripe" },
      { status: 500 }
    );
  }
}
