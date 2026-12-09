
"use client";

import { useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);

interface PaymentFormProps {
  clientSecret: string;
  onSuccess: () => void;
}

function PaymentForm({
  clientSecret,
  onSuccess,
}: PaymentFormProps) {
  const stripe = useStripe();
  const elements = useElements();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handlePayment = async () => {
    if (!stripe || !elements) return;

    setLoading(true);
    setError("");

    const { error: submitError } = await elements.submit();

    if (submitError) {
      setError(submitError.message || "Invalid payment details");
      setLoading(false);
      return;
    }

    const { error: paymentError, paymentIntent } =
      await stripe.confirmPayment({
        elements,
        clientSecret,
        redirect: "if_required",
      });

    if (paymentError) {
      setError(paymentError.message || "Payment failed");
    } else if (paymentIntent?.status === "succeeded") {
      onSuccess();
    } else {
      setError("Payment is not completed yet.");
    }

    setLoading(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <PaymentElement />

      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      <button
        type="button"
        onClick={handlePayment}
        disabled={!stripe || loading}
        className="w-full p-3 rounded-xl font-bold bg-[#EE5E7F] hover:bg-[#f33f69] text-white transition-all disabled:opacity-50"
      >
        {loading ? "Processing..." : "Pay Now"}
      </button>
    </div>
  );
}

interface StripePaymentFormProps {
  clientSecret: string;
  onSuccess: () => void;
}

export default function StripePaymentForm({
  clientSecret,
  onSuccess,
}: StripePaymentFormProps) {
  return (
    <Elements
      stripe={stripePromise}
      options={{
        clientSecret,
        appearance: {
          theme: "stripe",
          variables: {
            colorPrimary: "#EE5E7F",
            borderRadius: "12px",
          },
        },
      }}
    >
      <PaymentForm
        clientSecret={clientSecret}
        onSuccess={onSuccess}
      />
    </Elements>
  );
}
