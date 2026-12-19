interface MidtransSnapResult {
  order_id?: string;
  status_code?: string;
  transaction_status?: string;
}

interface MidtransSnapCallbacks {
  onSuccess?: (result: MidtransSnapResult) => void;
  onPending?: (result: MidtransSnapResult) => void;
  onError?: (result: MidtransSnapResult) => void;
  onClose?: () => void;
}

interface MidtransSnap {
  pay(token: string, callbacks?: MidtransSnapCallbacks): void;
}

interface Window {
  snap?: MidtransSnap;
}

declare module "midtrans-client" {
  export class Snap {
    constructor(config: {
      isProduction: boolean;
      serverKey?: string;
      clientKey?: string;
    });
    createTransaction(data: unknown): Promise<{ token: string; redirect_url: string }>;
    transaction: {
      status(orderId: string): Promise<unknown>;
    };
  }

  const midtrans: { Snap: typeof Snap };
  export default midtrans;
}
