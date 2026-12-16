"use client";

import { useState } from "react";
import { Card, Button } from "@/components/ui";

export type PaymentMethodType = "bank" | "ewallet" | "card";

interface PaymentMethodProps {
  onMethodSelect: (method: PaymentMethodType) => void;
  onSimulate: (success: boolean) => void;
}

const methods: {
  id: PaymentMethodType;
  icon: string;
  name: string;
  description: string;
}[] = [
  {
    id: "bank",
    icon: "🏦",
    name: "Bank Transfer",
    description: "Virtual account simulation",
  },
  {
    id: "ewallet",
    icon: "📱",
    name: "E-wallet",
    description: "QR / wallet simulation",
  },
  {
    id: "card",
    icon: "💳",
    name: "Credit/Debit Card",
    description: "Demo only — no real card data required",
  },
];

export function PaymentMethod({ onMethodSelect, onSimulate }: PaymentMethodProps) {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodType | null>(null);

  function handleMethodChange(method: PaymentMethodType) {
    setSelectedMethod(method);
    onMethodSelect(method);
  }

  return (
    <Card className="space-y-4 p-6">
      <h2 className="text-heading font-semibold text-stayease-ink">Payment Method</h2>
      <fieldset className="space-y-3">
        <legend className="sr-only">Choose a payment method</legend>
        {methods.map((method) => {
          const selected = selectedMethod === method.id;
          return (
            <label
              key={method.id}
              className={`flex cursor-pointer items-start gap-3 rounded-lg border-2 p-4 transition-colors hover:bg-stayease-canvas ${
                selected
                  ? "border-stayease-primary bg-blue-50"
                  : "border-stayease-border bg-white"
              }`}
            >
              <input
                type="radio"
                name="payment-method"
                value={method.id}
                checked={selected}
                onChange={() => handleMethodChange(method.id)}
                className="mt-1 h-4 w-4 cursor-pointer accent-stayease-primary"
              />
              <span aria-hidden="true" className="text-2xl">{method.icon}</span>
              <span className="min-w-0">
                <span className="block font-semibold text-stayease-ink">{method.name}</span>
                <span className="mt-1 block text-caption text-gray-600">{method.description}</span>
              </span>
            </label>
          );
        })}
      </fieldset>
      <div className="space-y-2">
        <Button
          type="button"
          onClick={() => onSimulate(true)}
          className="w-full"
          variant="success"
          disabled={!selectedMethod}
        >
          Simulate Successful Payment
        </Button>
        <Button
          type="button"
          onClick={() => onSimulate(false)}
          className="w-full"
          variant="danger"
          disabled={!selectedMethod}
        >
          Simulate Failed Payment
        </Button>
      </div>
    </Card>
  );
}

export default PaymentMethod;
