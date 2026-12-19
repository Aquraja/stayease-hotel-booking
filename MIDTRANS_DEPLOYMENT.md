# Midtrans deployment note

Set `MIDTRANS_SERVER_KEY`, `MIDTRANS_SIGNATURE_SECRET_KEY`, and `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY` in the Vercel project environment settings for the appropriate Production and Preview environments. For legacy Midtrans accounts where the Signature Secret Key still matches the Server Key, the signature endpoint falls back to `MIDTRANS_SERVER_KEY`. Set `NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION` to `true` only for the production Midtrans account; leave it `false` for sandbox.

After the first Vercel deployment, configure the Payment Notification URL manually in Midtrans Dashboard → Settings → Configuration:

`https://<your-vercel-domain>/api/payment/notification`

The webhook URL cannot be configured from application code. The notification endpoint verifies Midtrans signatures before updating stored payment and booking status.
