// src/components/paidcourse/razorpayCheckout.ts
//
// Paid Course Phase T2 — the browser half of Razorpay Standard Checkout
// (shape confirmed against Razorpay's official docs, 2026-12-04):
// load https://checkout.razorpay.com/v1/checkout.js, construct
// `new Razorpay(options)` with the SERVER-created order id, and open it.
// Card/UPI details are entered on Razorpay's own modal — they never
// touch this app.
//
// The handler callback's success is NOT access: it only means Razorpay
// reports the payment done. The caller verifies the handler signature
// with the server (paidApi.verifyCheckoutPayment) and the signed
// webhook is what actually unlocks the course. Dismissal is reported
// via options.modal.ondismiss and payment failure via the
// 'payment.failed' event — both surface as honest UI states, never as
// a silent nothing.

import type { CheckoutSession } from './paidApi';

const CHECKOUT_SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js';

interface RazorpayHandlerResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayFailureResponse {
  error?: {
    description?: string;
    reason?: string;
    metadata?: { order_id?: string; payment_id?: string };
  };
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, handler: (response: RazorpayFailureResponse) => void) => void;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description?: string;
  order_id: string;
  prefill?: { name?: string; email?: string };
  theme?: { color?: string };
  modal?: { ondismiss?: () => void };
  handler?: (response: RazorpayHandlerResponse) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

let scriptPromise: Promise<void> | null = null;

/** Load checkout.js once (subsequent calls reuse the same promise). */
export function loadRazorpayCheckoutScript(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = CHECKOUT_SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error('The Razorpay checkout could not be loaded. Check your connection and try again.'));
    };
    document.body.appendChild(script);
  });
  return scriptPromise;
}

export interface OpenCheckoutCallbacks {
  prefillName?: string;
  prefillEmail?: string;
  /** Razorpay reports success — carries the ids + signature to verify server-side. */
  onSuccess: (response: RazorpayHandlerResponse) => void;
  /** The learner closed the checkout without paying. */
  onDismiss: () => void;
  /** Razorpay reports the payment attempt failed. */
  onFailure: (message: string) => void;
}

/**
 * Open Razorpay Checkout for a server-created order. Exactly one of the
 * callbacks fires per open (success / dismiss / failure); a failure
 * after some retries can be followed by a dismiss, in which case the
 * failure has already been reported and the dismiss is ignored.
 */
export async function openRazorpayCheckout(
  session: CheckoutSession,
  callbacks: OpenCheckoutCallbacks
): Promise<void> {
  await loadRazorpayCheckoutScript();
  if (!window.Razorpay) {
    throw new Error('The Razorpay checkout could not be loaded. Check your connection and try again.');
  }
  let settled = false;
  const rzp = new window.Razorpay({
    key: session.keyId,
    amount: session.amount,
    currency: session.currency,
    name: 'Electronics Engineering Mentor',
    description: session.productTitle,
    order_id: session.orderId,
    prefill: {
      ...(callbacks.prefillName ? { name: callbacks.prefillName } : {}),
      ...(callbacks.prefillEmail ? { email: callbacks.prefillEmail } : {}),
    },
    theme: { color: '#f59e0b' },
    modal: {
      ondismiss: () => {
        if (settled) return;
        settled = true;
        callbacks.onDismiss();
      },
    },
    handler: (response) => {
      if (settled) return;
      settled = true;
      callbacks.onSuccess(response);
    },
  });
  rzp.on('payment.failed', (response) => {
    if (settled) return;
    settled = true;
    callbacks.onFailure(
      response.error?.description ||
        'The payment did not go through. No money was taken for this attempt — you can try again.'
    );
  });
  rzp.open();
}
