# Middle

A Nigerian online shop for physical goods and downloads. Next.js 14, Supabase, Paystack, Resend.

## Run it

```bash
npm install
npm run dev
```

Until `NEXT_PUBLIC_SHOP_OPEN` is `true` it runs on a sample catalogue (`src/lib/demo-products.json`) with a preview banner, and ordering is off.

## Go live

1. **Database.** In the Supabase SQL editor run, in order: `supabase/migrations/0001_initial.sql`, `0002_secure_checkout.sql`, `0003_sizes_settings_reviews.sql`, then `supabase/storage.sql`. They create a separate `middle` schema, so the shop can share a Supabase project with another app. Then add `middle` under Project Settings -> Data API -> Exposed schemas, and add `https://<your site>/**` under Authentication -> URL Configuration -> Redirect URLs. `supabase/seed.sql` adds sample products and is optional.
2. **Keys.** Copy `.env.example` to `.env.local` and fill it in. Set the same values on your host.
3. **Paystack.** Set the webhook to `https://<your site>/api/webhooks/paystack`.
4. **Admin.** Create an account in the shop, then run `update middle.customers set is_admin = true where email = '<you>';`
5. **Settings.** In the shop's admin, open Settings: delivery fee, delivery times, returns policy, contact details, and where order alerts go.
6. **Open.** Set `NEXT_PUBLIC_SHOP_OPEN` to `true` on your host and redeploy. Do this only after steps 1 to 3, or the product pages will fail.
7. **Email.** Receipts, delivery updates, order alerts and campaigns need `RESEND_API_KEY` and `EMAIL_FROM`. Without them the shop still sells, silently.

## How an order works

`/api/checkout` reads prices and stock from the database (never from the browser), saves a pending order and opens Paystack. The webhook and the order page both verify the payment with Paystack and call `mark_order_paid`, which settles an order exactly once: stock, status and customer totals. Buyers follow their order at a private link, with or without an account.
