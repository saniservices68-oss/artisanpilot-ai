import Stripe from "stripe";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: Request) {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    const token = req.headers
      .get("authorization")
      ?.replace(/^Bearer /i, "");

    if (!token) {
      return NextResponse.json(
        { error: "Connexion obligatoire" },
        { status: 401 }
      );
    }

    const { data: { user }, error } =
      await supabase.auth.getUser(token);

    if (error || !user) {
      return NextResponse.json(
        { error: "Utilisateur non connecté" },
        { status: 401 }
      );
    }

    const stripe = new Stripe(
      process.env.STRIPE_SECRET_KEY!
    );

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer_email: user.email,
      client_reference_id: user.id,

      metadata: {
        user_id: user.id,
      },

      subscription_data: {
        metadata: {
          user_id: user.id,
        },
      },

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
