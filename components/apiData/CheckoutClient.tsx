"use client";

import { useState } from "react";
import { useAppSelector } from "@/redux/hooks";
import { createPaymentIntent } from "@/app/actions/payment";
import StripePaymentForm from "../Home/StripePaymentForm";
import { useEffect } from "react";

export default function CheckoutClient() {
  const currentPlan = useAppSelector((state) => state.plan.cart[0] ?? null);

  const [clientSecret, setClientSecret] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);
  const handleCheckout = async () => {
    if (!currentPlan?.id) {
      setError("Please select a plan first.");
      return;
    }

    setLoading(true);
    setError("");

    const result = await createPaymentIntent(currentPlan.id);

    if (result.error || !result.clientSecret) {
      setError(result.error || "Unable to start payment.");
      setLoading(false);
      return;
    }

    setClientSecret(result.clientSecret);
    setLoading(false);
  };

  if (!isMounted) {
    return (
      <div className="w-full max-w-4xl mx-auto my-10 p-6 bg-[#faf5f0] rounded-lg animate-pulse">
        <div className="h-10 bg-gray-200 rounded mb-6" />
        <div className="h-12 bg-gray-200 rounded mb-4" />
        <div className="h-32 bg-gray-200 rounded mb-4" />
      </div>
    );
  }

  if (!currentPlan) {
    return (
      <div className="max-w-4xl mx-auto my-10 p-6 text-center">
        <h2 className="text-xl font-bold">No plan selected</h2>
        <p className="text-gray-500 mt-2">
          Please select a plan before checkout.
        </p>
      </div>
    );
  }
  return (
    <div className="w-full max-w-4xl mx-auto bg-[#faf5f0] p-4 sm:p-6 flex flex-col gap-6 my-6 sm:my-10 rounded-lg shadow-xs">
      <div className="flex flex-col sm:flex-row gap-4 sm:gap-0 justify-between items-center border-b border-orange-100 pb-4 sm:pb-0">
        <img
          src="https://phonico.com/_next/image/?url=%2Fimages%2FsiteLogo.png&w=128&q=75"
          alt="Logo"
          className="h-auto max-w-[128px]"
        />

        <div className="flex flex-col gap-1 text-center sm:text-left">
          <h1 className="font-bold text-2xl sm:text-3xl text-gray-900">
            {currentPlan.data_usable}GB
          </h1>
          <p className="text-gray-600 text-sm sm:text-base">
            {currentPlan.name}
          </p>
        </div>

        <h1 className="font-bold text-2xl text-gray-900">
          ${currentPlan.price}
        </h1>
      </div>

      <div className="flex flex-col gap-4">
        <input
          className="bg-white p-3 rounded-xl w-full border border-gray-300 focus:outline-none focus:border-[#EE5E7F] transition-colors text-sm sm:text-base"
          type="text"
          inputMode="numeric"
          maxLength={15}
          placeholder="Enter 15-digit IMEI"
        />

        <input
          className="bg-white p-3 rounded-xl w-full border border-gray-300 focus:outline-none focus:border-[#EE5E7F] transition-colors text-sm sm:text-base"
          type="text"
          inputMode="numeric"
          maxLength={5}
          placeholder="Enter 5-digit ZIP CODE"
        />
      </div>

      <div className="flex flex-col gap-3 bg-white border border-gray-200 p-4 rounded-xl shadow-2xs">
        <div className="flex justify-between border-b border-gray-100 pb-2 items-center text-sm sm:text-base">
          <h1 className="font-semibold text-gray-700">Discount</h1>
          <h1 className="font-bold text-gray-900">$0</h1>
        </div>

        <div className="flex justify-between border-b border-gray-100 pb-2 items-center text-sm sm:text-base">
          <h1 className="font-semibold text-gray-700">Amount from wallet</h1>
          <h1 className="font-bold text-gray-900">$0</h1>
        </div>

        <div className="flex justify-between border-b border-gray-100 pb-2 items-center text-sm sm:text-base">
          <h1 className="font-semibold text-gray-700">Amount from card</h1>
          <h1 className="font-bold text-gray-900">${currentPlan.price}</h1>
        </div>

        <div className="flex justify-between items-center pt-3 mt-1 border-t-2 border-dashed border-orange-100">
          <h1 className="font-bold text-gray-800 text-base sm:text-lg">
            Subtotal
          </h1>
          <h1 className="font-extrabold text-xl sm:text-2xl text-gray-900">
            ${currentPlan.price}
          </h1>
        </div>
      </div>

      {error && <p className="text-red-600 text-sm">{error}</p>}

      {success ? (
        <div className="p-4 bg-green-50 text-green-700 rounded-xl text-center font-semibold">
          Payment successful!
        </div>
      ) : clientSecret ? (
        <StripePaymentForm
          clientSecret={clientSecret}
          onSuccess={() => setSuccess(true)}
        />
      ) : (
        <button
          type="button"
          onClick={handleCheckout}
          disabled={loading}
          className="w-full p-3 rounded-xl font-bold bg-white hover:text-white hover:bg-[#EE5E7F] text-[#EE5E7F] border-[#fbc4d0] border-2 transition-all text-sm tracking-wide shadow-sm uppercase cursor-pointer disabled:opacity-50"
        >
          {loading ? "Please wait..." : "Pay now"}
        </button>
      )}
    </div>
  );
}
