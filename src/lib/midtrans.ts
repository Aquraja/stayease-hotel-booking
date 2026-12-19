import snap from "midtrans-client";
import { createHash, timingSafeEqual } from "node:crypto";

export const snapClient = new snap.Snap({
  isProduction: process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === "true" || process.env.MIDTRANS_ENVIRONMENT === "production",
  serverKey: process.env.MIDTRANS_SERVER_KEY || "",
  clientKey: process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || ""
});

export interface MidtransPaymentRequest {
  transaction_details: { order_id: string; gross_amount: number };
  customer_details: {
    first_name: string;
    last_name?: string;
    email: string;
    phone: string;
  };
  item_details?: Array<{ id: string; price: number; quantity: number; name: string }>;
  callbacks?: { finish: string };
}

export type MidtransNotificationStatus = {
  order_id: string;
  status_code: string;
  transaction_status: string;
  gross_amount: string;
  transaction_id?: string;
  transaction_time?: string;
  fraud_status?: string;
  signature_key: string;
  payment_type?: string;
};

export function isMidtransNotification(value: unknown): value is MidtransNotificationStatus {
  if (!value || typeof value !== "object") return false;
  const status = value as Record<string, unknown>;
  return typeof status.order_id === "string"
    && typeof status.transaction_status === "string"
    && typeof status.gross_amount === "string"
    && Number.isFinite(Number(status.gross_amount))
    && typeof status.status_code === "string"
    && typeof status.signature_key === "string";
}

export function verifyMidtransNotificationSignature(
  notification: Pick<MidtransNotificationStatus, "order_id" | "status_code" | "gross_amount" | "signature_key">,
  signatureSecret: string
): boolean {
  const expected = createHash("sha512")
    .update(`${notification.order_id}${notification.status_code}${notification.gross_amount}${signatureSecret}`)
    .digest();
  const received = Buffer.from(notification.signature_key, "hex");
  return received.length === expected.length && timingSafeEqual(received, expected);
}

export function mapMidtransPaymentStatus(
  status: MidtransNotificationStatus
): "PAID" | "PROCESSING" | "FAILED" | "EXPIRED" | "REFUNDED" | null {
  if (status.transaction_status === "settlement") {
    if (status.status_code !== "200") return null;
    if (status.fraud_status && status.fraud_status !== "accept") return null;
    return "PAID";
  }
  if (status.transaction_status === "capture") {
    if (status.status_code !== "200") return null;
    if (status.fraud_status === "accept") return "PAID";
    if (status.fraud_status === "challenge") return "PROCESSING";
    if (status.fraud_status === "deny") return "FAILED";
    return null;
  }
  if (status.transaction_status === "pending" || status.transaction_status === "authorize") return "PROCESSING";
  if (status.transaction_status === "expire") return "EXPIRED";
  if (status.transaction_status === "cancel" || status.transaction_status === "deny") return "FAILED";
  if (status.transaction_status === "refund" || status.transaction_status === "partial_refund") return "REFUNDED";
  return null;
}

export async function createMidtransTransaction(paymentData: MidtransPaymentRequest): Promise<{
  token: string;
  redirect_url: string;
}> {
  return snapClient.createTransaction(paymentData);
}

export async function getMidtransTransactionStatus(orderId: string): Promise<unknown> {
  return snapClient.transaction.status(orderId);
}
