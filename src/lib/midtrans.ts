import snap from "midtrans-client";

export const snapClient = new snap.Snap({
  isProduction: process.env.MIDTRANS_ENVIRONMENT === "production",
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
