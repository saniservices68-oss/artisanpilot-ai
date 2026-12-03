import Stripe from "stripe";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: Request) {
  const stripe = new Stripe(
    process.env.SUPABASE_SECRET_KEY!
  );

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const body = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!signature) {
    return new NextResponse("Signature manquante", {
      status: 400,
    });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch {
    return new NextResponse("Webhook invalide", {
      status: 400,
    });
  }

  try {
    let subscriptionId: string | undefined;

    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      subscriptionId =
        typeof session.subscription === "string"
          ? session.subscription
          : session.subscription?.id;
    }

    if (
      event.type === "customer.subscription.created" ||
      event.type === "customer.subscription.updated" ||
      event.type === "customer.subscription.deleted"
    ) {
      subscriptionId = event.data.object.id;
    }

    if (subscriptionId) {
      const subscription =
        await stripe.subscriptions.retrieve(subscriptionId);

      const userId = subscription.metadata.user_id;

      if (!userId) {
        throw new Error("Utilisateur introuvable");
      }

      const item = subscription.items.data[0] as unknown as {
        current_period_end?: number;
      };

      const periodEnd =
        item?.current_period_end ??
        (subscription as unknown as {
          current_period_end?: number;
        }).current_period_end;

      const { error } = await supabase
        .from("subscriptions")
        .upsert(
          {
            user_id: userId,
            stripe_customer_id:
              typeof subscription.customer === "string"
                ? subscription.customer
                : subscription.customer.id,
            stripe_subscription_id: subscription.id,
            status: subscription.status,
            current_period_end: periodEnd
              ? new Date(periodEnd * 1000).toISOString()
              : null,
          },
          { onConflict: "user_id" }
        );

      if (error) throw error;
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Erreur webhook:", error);

    return new NextResponse("Erreur serveur", {
      status: 500,
    });
  }
}
