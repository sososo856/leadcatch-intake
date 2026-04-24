# leadcatch-intake

LeadCatch AI client intake form, hosted at `intake.leadcatch.homes`.

Form lives at `/?stripe_customer_id=<id>` — the `stripe_customer_id` URL param is required; the form blocks submission if it's missing. Customers arrive here from the OAuth-completion email sent by Make Scenario B.

## Flow

1. Customer submits form → `POST /api/submit`
2. Route validates all fields server-side, then forwards JSON to `MAKE_INTAKE_WEBHOOK_URL` (Make Scenario C's webhook)
3. Make Scenario C writes business data to datastore `90246`, generates AI greeting, calls Twilio Provisioner, sends welcome SMS

## Configuration

Set in Vercel project → Settings → Environment Variables:

- `MAKE_INTAKE_WEBHOOK_URL` — Scenario C webhook URL (e.g. `https://hook.us2.make.com/abc123...`)

## Local dev

```bash
npm install
cp .env.example .env.local  # set MAKE_INTAKE_WEBHOOK_URL
npm run dev
# http://localhost:3000/?stripe_customer_id=cus_test_local
```

## Deploy

```bash
vercel --prod
```

Custom domain: `intake.leadcatch.homes` — add CNAME record at Porkbun pointing to `cname.vercel-dns.com`.
