# VERICORE FINANCIAL

**Full-Stack Fintech Card Verification & Business Risk Assessment Platform**

VERICORE FINANCIAL is an enterprise portfolio platform demonstrating how a modern financial technology institution receives payment verification requests from businesses, tokenizes test-mode payment methods without touching raw card credentials, screens corporate risk indicators, conducts MFA-protected manual administrator reviews, and communicates decisions via Resend.

---

## Core Architecture & Features

### 1. Public Institutional Portal (`/`)
- Bank-grade navy (`#062B55`), royal blue (`#1268B3`), white, and light gray (`#F4F7FA`) responsive interface.
- Sections for **How It Works**, **Payment Verification**, **Business Risk Assessment**, **Secure Verification Process**, **FAQ**, and **Contact Support**.

### 2. Business Onboarding & Dashboard (`/register`, `/login`, `/dashboard`)
- **Business Registration**: Validated with React Hook Form + Zod, bcrypt-12 password hashing, duplicate email prevention, and email ownership verification (`/verify-email`).
- **Business Dashboard**:
  - Overview KPIs (Total, Pending, Approved, Rejected) & Recent Applications table
  - **Submit Verification** (`/dashboard/submit`): Supports live Stripe Test Mode `<PaymentElement />` when `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` / `STRIPE_SECRET_KEY` are configured, and a built-in **Stripe Test Mode Tokenized Simulator** (`pm_card_visa`, `pm_card_mastercard`, `pm_card_amex`, `pm_card_chargeDeclined`, `pm_card_authenticationRequired`, `pm_card_insufficientFunds`) out of the box.
  - **Zero Raw Card Data**: Never collects, transmits, or persists raw card numbers (PAN), CVVs, or PINs.
  - **My Applications**, **Verification History**, **Notifications**, **Company Profile**, and **Security Settings** (optional Business TOTP MFA).

### 3. Restricted Admin Portal (`/admin/login`, `/admin`)
- **Mandatory Admin MFA**: Enforces password authentication + RFC-6238 TOTP 6-digit authenticator verification.
- **Admin Dashboard**: 7 live KPI cards + interactive charts (Applications Over Time, Approval/Rejection Rates, Payment Verification Outcomes, Risk Distribution).
- **Manual Payment & Business Review** (`/admin/applications/[id]`):
  - Displays Business Information, Tokenized Payment Method Information (`**** **** **** 4242`, `pm_...`, `cus_...`), Risk Signals, and Previous Application History.
  - Separate **Manual Admin Review (Payment)** and **Manual Business Verification** panels.
  - Every action opens a confirmation dialog requiring a mandatory **Review Note** (minimum 10 characters), records Admin ID + UTC timestamp, writes an `AuditLog`, and optionally dispatches an email notification.
  - Explicitly prevents equating processor SetupIntent success with cardholder identity authenticity.
- **Email Notification Center** (`/admin/emails`): Resend integration with 6 institutional templates, live preview, editable subject & reviewer notes, and `EmailLog` delivery history.
- **Activity Logs** (`/admin/logs`) & **Risk Monitoring** (`/admin/risk`).

---

## Tech Stack

- **Frontend**: Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Radix Dialog, Lucide Icons, React Hook Form, Zod
- **Backend**: Next.js Route Handlers, Node.js, Prisma ORM, PostgreSQL (Supabase)
- **Security**: `bcryptjs` (cost 12), `jose` HS256 HttpOnly SameSite=Lax JWT sessions, RFC-6238 TOTP MFA (`qrcode` + Node `crypto`), sliding-window rate limiting, Origin CSRF verification, Stripe Webhook signature verification (`stripe.webhooks.constructEvent`)
- **Integrations**: Stripe Test Mode (`stripe`, `@stripe/react-stripe-js`), Resend (`resend`)

---

## Database Schema (`prisma/schema.prisma`)

Models: `User`, `Business`, `Application`, `AdminReview`, `RiskIndicator`, `EmailLog`, `AuditLog`, `Notification`.  
**No database fields exist for raw card numbers, CVVs, PINs, or security codes.**

---

## Local Setup & Database Migrations

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables** (`.env`):
   Copy `.env.example` to `.env` and set `DATABASE_URL`, `AUTH_SECRET`, `CSRF_SECRET`, and optionally Stripe Test keys and Resend API key.

3. **Generate Prisma Client, run migrations, and seed 10 demo applications**:
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   npm run db:seed
   ```

4. **Start the development server**:
   ```bash
   npm run dev
   ```

---

## Portfolio Demo Mode Credentials

When `NEXT_PUBLIC_DEMO_MODE="true"`, a visible **DEMO MODE** banner is displayed and 10 fictional applications (`VF-2026-001` – `VF-2026-010`) are seeded across Approved, Rejected, Escalated, Additional Info Requested, and Pending Manual Review states.

| Portal | URL | Email | Password | MFA |
| --- | --- | --- | --- | --- |
| **Business Portal** | `/login` | `treasury@meridianlogistics.com` | `BusinessDemo#2026` | Optional |
| **Admin Portal** | `/admin/login` | `admin@vericore.financial` | `AdminVericore#2026` | Required (`JBSWY3DPEHPK3PXP`) |

---

## Production Deployment Instructions (Vercel + Supabase)

1. Push repository to GitHub (`.env` is gitignored).
2. Create a Vercel project and configure Environment Variables:
   - `DATABASE_URL`: Supabase PostgreSQL pooler/direct connection string
   - `AUTH_SECRET` & `CSRF_SECRET`: 64-char random hex strings (`openssl rand -hex 32`)
   - `NEXT_PUBLIC_APP_URL`: Your production HTTPS URL
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`
   - `RESEND_API_KEY` & verified domain `RESEND_FROM_EMAIL`
   - `NEXT_PUBLIC_DEMO_MODE`: `"false"` for strict production (or `"true"` for live portfolio demo)
3. Deploy migrations to production PostgreSQL:
   ```bash
   npx prisma migrate deploy
   ```
4. Configure Stripe Webhook endpoint pointing to `https://your-domain.com/api/stripe/webhook` for `setup_intent.succeeded` and `setup_intent.setup_failed`.
5. Build command on Vercel: `npm run build` (`prisma generate && next build`).
