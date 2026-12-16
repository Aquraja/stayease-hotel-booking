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
