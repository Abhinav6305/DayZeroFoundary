# DayZeroFoundry Backend

Saves submitted ideas to Firestore and emails the team whenever someone files an idea.

## What's Here

- `server.js` - the API (`GET /api/health`, `POST /api/intake`)
- `package.json` - backend dependencies
- `.env.example` - secrets template

## Run It Locally

1. Install Node 18+ if you do not have it.
2. In this folder: `npm install`
3. Copy `.env.example` to `.env` and fill in the values below.
4. Run `npm start`. The API runs at `http://localhost:4000`.

## Environment

1. `SMTP_USER` and `SMTP_PASS` - recommended for local Gmail sending. `SMTP_PASS` must be a Gmail App Password, not your normal login password.
2. `RESEND_API_KEY` - optional production provider. Resend requires a verified domain before it can send to arbitrary recipients.
3. `NOTIFICATION_RECIPIENTS` - comma-separated recipients. Example: `founder@example.com,ops@example.com`
4. `MAIL_FROM` - optional sender. For SMTP, use the Gmail address. For Resend, use a verified domain sender in production.
5. `TURNSTILE_SECRET_KEY` - Cloudflare Turnstile secret key.
6. `FIRESTORE_ENABLED` - optional. Keep `false` unless Firestore is configured and enabled.
7. `ALLOWED_ORIGIN` - keep `*` while testing; later set it to your site's URL.

Submissions are always appended to `files/data/submissions.jsonl` locally. That folder is gitignored.

## Frontend Connection

The React frontend posts to `/api/intake`. In local dev, Vite proxies `/api` to `http://127.0.0.1:4000`. In production, set `VITE_API_URL` to your hosted backend URL if the frontend and API are deployed separately.

## Hosting

Render or Railway are the simplest fit for this always-on Node API. Build with `npm install`, start with `npm start`, and add the same environment variables in the hosting dashboard.

## Test It

```bash
curl http://localhost:4000/api/health
```

You should get back `{ "ok": true, "mailConfigured": true, ... }`.
