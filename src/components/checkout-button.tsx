"use client";

import Link from "next/link";
import { useRef, useState } from "react";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void; on: (event: string, callback: (response: unknown) => void) => void };
  }
}

export function CheckoutButton({ productSlug }: { productSlug: string }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const idempotencyKey = useRef(crypto.randomUUID());

  async function loadCheckoutScript() {
    if (window.Razorpay) return;
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Secure checkout could not be loaded."));
      document.body.appendChild(script);
    });
  }

  async function checkout() {
    setBusy(true);
    setMessage("");
    let checkoutOpened = false;
    try {
      const orderResponse = await fetch("/api/v1/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": idempotencyKey.current },
        body: JSON.stringify({ productSlug }),
      });
      const orderData = await orderResponse.json() as { order?: { id: string; title?: string }; error?: { message?: string } };
      if (!orderResponse.ok || !orderData.order) {
        if (orderResponse.status === 401) throw new Error("Sign in to continue to checkout.");
        throw new Error(orderData.error?.message ?? "Could not create an order.");
      }
      const checkoutResponse = await fetch(`/api/v1/orders/${orderData.order.id}/checkout`, { method: "POST" });
      const checkoutData = await checkoutResponse.json() as { keyId?: string; providerOrderId?: string; amount?: number; currency?: string; error?: { message?: string } };
      if (!checkoutResponse.ok || !checkoutData.providerOrderId || !checkoutData.keyId) throw new Error(checkoutData.error?.message ?? "Could not start secure checkout.");
      await loadCheckoutScript();
      if (!window.Razorpay) throw new Error("Secure checkout is unavailable.");
      const checkout = new window.Razorpay({
        key: checkoutData.keyId,
        order_id: checkoutData.providerOrderId,
        amount: checkoutData.amount,
        currency: checkoutData.currency,
        name: "RANKBOOK",
        description: orderData.order.title ?? "Test series access",
        handler() {
          setMessage("Payment submitted. Access is granted only after secure server verification; check your orders for the confirmed status.");
          setBusy(false);
        },
        modal: { ondismiss() { setBusy(false); } },
      });
      checkout.on("payment.failed", () => {
        setMessage("The provider reports that payment did not complete. No access has been granted.");
        setBusy(false);
      });
      checkoutOpened = true;
      checkout.open();
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "Checkout could not start.");
    } finally {
      if (!checkoutOpened) setBusy(false);
    }
  }

  return <div className="checkout-action"><button className="button button-gold button-full" disabled={busy} onClick={() => void checkout()}>{busy ? "Preparing checkout…" : "Continue to secure checkout"}</button>{message && <p className="checkout-message" role="status">{message}{message.startsWith("Sign in") && <> <Link href="/login">Sign in</Link>.</>}</p>}</div>;
}
