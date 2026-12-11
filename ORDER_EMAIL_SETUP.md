# Care Pro home-care ordering and email

Home-care checkout is at `/home-care/checkout.html`. Hospital ordering remains on its existing WhatsApp links. The Vercel Node endpoint at `/api/orders` recalculates catalog prices and stock server-side; browser-submitted totals are ignored. Delivery is quoted after the order based on the destination, so checkout displays the product subtotal and asks the team to confirm delivery cost.

## Activate Resend

Set these **server-side** environment variables in the Care Pro Vercel project (Production, Preview, and Development as needed):

- `RESEND_API_KEY`: a Resend API key authorized to send email.
- `RESEND_FROM_EMAIL`: for example `Care Pro <orders@careproco.store>`, after verifying `careproco.store` in Resend and publishing the DNS records Resend provides.

The recipient for store notifications is fixed to `careproco@gmail.com`. The function emails the full order and address to Care Pro and sends an acknowledgement to the customer. Do not place the API key in browser code or commit it.
