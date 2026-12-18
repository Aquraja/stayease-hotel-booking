"use client";

import { Card } from "@/components/ui";
import { Button } from "@/components/ui";

export function PaymentMethod({ onPay, loading }: { onPay: () => void; loading: boolean }) {
  return (
    <Card className="space-y-4 p-6">
      <h2 className="text-heading font-semibold text-stayease-ink">Secure payment</h2>
      <p className="text-sm leading-6 text-slate-600">Choose from the payment methods available in Midtrans secure checkout. Your card details are never stored by StayEase.</p>
      <Button type="button" onClick={onPay} className="w-full" disabled={loading}>
        {loading ? "Connecting to Midtrans..." : "Continue to secure payment"}
      </Button>
    </Card>
  );
}

export default PaymentMethod;
