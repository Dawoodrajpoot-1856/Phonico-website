"use server";

import { stripe } from "@/lib/stripe";
import { getGuestPlans } from "@/services/plans.services";

export async function createPaymentIntent(planId: string | number) {
  try {
    if (!planId) {
      return { error: "Plan ID is required" };
    }

    const plans = await getGuestPlans();

    const selectedPlan = plans.find(
      (plan: any) => String(plan.id) === String(planId),
    );

    if (!selectedPlan) {
      return { error: "Selected plan not found" };
    }

    const amount = Math.round(Number(selectedPlan.price) * 100);

    if (!Number.isSafeInteger(amount) || amount <= 0) {
      return { error: "Invalid plan price" };
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: "usd",
      automatic_payment_methods: {
        enabled: true,
      },
      metadata: {
        planId: String(selectedPlan.id),
        planName: String(selectedPlan.name ?? ""),
      },
    });

    return {
      clientSecret: paymentIntent.client_secret,
    };
  } catch (error: any) {
    console.error("STRIPE ERROR:", error);
    console.error("ERROR MESSAGE:", error?.message);
    console.error("ERROR TYPE:", error?.type);
    console.error("ERROR CODE:", error?.code);

    return {
      error: error?.message || "Unknown Stripe error",
    };
  }
}
