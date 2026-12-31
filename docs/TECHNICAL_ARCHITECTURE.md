# Kasmandi Kalan Real Estate Platform — Technical Architecture

## 1. Architecture Overview

The **Kasmandi Kalan Enclave** platform is built as a **multi-project, sales-conversion real estate OS** inside the existing **TrustOn Developers** repository. It preserves full visual/brand alignment while adding complete inventory, lead generation, TRUVI CRM sync, and operational admin tooling.

- **Frontend Framework**: React 19 + TanStack Start (SSR + streaming) + TanStack Router (file-based typed routing)
- **Language**: TypeScript 5.8
- **Styling & UI**: Tailwind CSS v4, Radix UI, Framer Motion, Lucide Icons, Recharts
- **Backend / API Layer**: TanStack Start Server Functions (`src/lib/platform.functions.ts`) + REST API v1 (`src/server/apiV1.ts` mounted in `src/server.ts`)
- **Database**: PostgreSQL via Supabase (with RLS policies, realtime updates, and full normalized schema in `supabase/migrations/20261228000000_kasmandi_platform_schema.sql`)
- **CRM Integration**: Dedicated server-side **TRUVI CRM Adapter** (`src/lib/truvi-crm.server.ts`)
- **Hosting Targets**: Vercel (`vercel.json`), Node VPS (`serve.mjs` / PM2 `ecosystem.config.cjs`), or Cloudflare Workers (`wrangler.jsonc`)

```text
Visitor / Ad Click (UTM captured)
        │
        ▼
Public Kasmandi Kalan Pages (/kasmandi-kalan, /master-plan, /location, /gallery, /site-visit)
        │
        ├──► Interactive SVG Master Plan & Plot Price Calculator (Live inventory)
        ├──► WhatsApp Contextual Deep Links
        └──► LeadCaptureForm (Zod + Honeypot + Rate Limit + DPDP Consent + UTM)
                    │
                    ▼
          submitPlatformLead() / POST /api/v1/leads
                    │
        ┌───────────┼───────────┬────────────────────┐
        ▼           ▼           ▼                    ▼
  PostgreSQL   Deduplication  Round-Robin      TRUVI CRM Adapter
  (Supabase)   (10-digit ph)  Exec/TC Routing  (POST /v1/leads + Retry Logs)
        │
        ▼
  Admin CRM & Ops Command Center (/admin/crm)
  ├── Overview & Charts        ├── Site Visits
  ├── Lead Management          ├── Bookings (auto-locks plot status)
  ├── Sales Pipeline (Kanban)  ├── Payments & Collections
  ├── Live Plot Inventory      ├── Campaigns & CPL/ROI
  ├── Sales Executives         ├── Daily/Monthly Reports (CSV)
  └── Telecallers              └── RBAC Matrix, Audit Logs & Multi-Project Registry
```

## 2. Multi-Project Scalability

Every table and state collection is scoped by `project_id` / `project.slug`:
- Flagship active project: `kasmandi-kalan` (`KK-LKO-01`)
- Existing project registry entry: `prime-estate` (`PE-LKO-02`)
- Admins can register new future projects directly in `/admin/crm → CRM · RBAC · Audit → Add Future Project` without code deployments.

## 3. Security & Compliance Controls

- **Authentication**: Supabase Auth + server-side role verification (`checkAdminStatus`)
- **RBAC**: 7-role permission matrix (`super_admin`, `admin`, `sales_manager`, `sales_executive`, `telecaller`, `accounts`, `viewer`) in `src/lib/security.ts`
- **Row-Level Security**: Enabled on all operational PostgreSQL tables; anonymous users can only read public `projects` and `plots`
- **Spam Protection**: Hidden honeypot field (`websiteUrl`) + Zod schema validation + per-phone sliding-window rate limiting
- **Privacy & Consent (DPDP Act Ready)**: Mandatory explicit consent checkbox stored with timestamp
- **Auditability**: Every inventory change, bulk price update, staff edit, booking, payment update, and project creation writes an immutable audit log entry
- **SSL/TLS & Secrets**: HTTPS enforced at edge host; `SUPABASE_SERVICE_ROLE_KEY`, `TRUVI_CRM_API_KEY`, and `TRUVI_CRM_WEBHOOK_SECRET` are strictly server-only

## 4. Database Backup & Recovery Strategy

- Automated daily PostgreSQL backups (Point-in-Time Recovery recommended on Supabase Pro tier)
- Weekly off-site encrypted `pg_dump` export to company-owned object storage (S3 / Backblaze / GCS)
- CSV one-click exports directly from `/admin/crm` for Leads, Inventory, and Reports

## 5. TRUVI CRM Integration Configuration

Add the following server-only variables in `.env` (or hosting dashboard):

```env
TRUVI_CRM_BASE_URL="https://api.truvicrm.example.com"
TRUVI_CRM_API_KEY="your_server_side_api_key"
TRUVI_CRM_WEBHOOK_SECRET="your_webhook_signing_secret"
TRUVI_CRM_DEFAULT_PROJECT_CODE="KK-LKO-01"
```

When these variables are omitted, the adapter runs cleanly in **Sandbox Mode**, still generating reference IDs, executing deduplication, assigning executives/telecallers, and logging full sync payloads in `/admin/crm → CRM · RBAC · Audit`.

## 6. Ownership & Handover Checklist

- [x] Complete TypeScript source code under company Git repository
- [x] Full PostgreSQL schema migration (`supabase/migrations/20261228000000_kasmandi_platform_schema.sql`)
- [x] REST API & Webhook documentation (`docs/API_DOCUMENTATION.md`)
- [x] Admin CMS (`/admin`) & CRM Operations Console (`/admin/crm`)
- [x] Commercial proposal & maintenance schedule (`docs/COMMERCIAL_PROPOSAL.md`)
- [ ] Transfer Supabase, hosting, domain DNS, GA4/Meta Pixel, and WhatsApp Business accounts to company ownership at go-live
