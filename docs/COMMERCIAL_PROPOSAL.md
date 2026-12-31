# Commercial Proposal — Kasmandi Kalan Real Estate Platform

**Client**: TrustOn Developers  
**Project**: Kasmandi Kalan Enclave, Malihabad, Lucknow (Multi-Project Scalable Platform)  
**Currency**: INR (₹), exclusive of 18% GST

---

## 1. Module-Wise Development Cost

| # | Module | Key Scope | Estimated Cost (₹) |
|---|--------|-----------|-------------------:|
| 1 | UI/UX Design & Design System | Mobile-first responsive layouts, Figma/component system, Kasmandi Kalan branding | ₹65,000 |
| 2 | Public Website & SEO | Homepage, Overview, Highlights, Location/Connectivity, Image & Video Gallery, Contact, Structured Data (JSON-LD) | ₹1,10,000 |
| 3 | Interactive Master Plan & Plot Inventory | SVG zoomable master plan, filters, hover tooltips, Plot Detail Drawer, live Price & EMI Calculator, CSV export | ₹1,20,000 |
| 4 | Lead Generation & Site Visit Funnel | Full lead capture form, UTM tracking, Site Visit scheduler, WhatsApp deep links, DPDP consent, spam protection | ₹60,000 |
| 5 | Admin Dashboard & CRM Ops (12 Modules) | Leads, Kanban Pipeline, Live Inventory/Bulk Rate Editor, Executives, Telecallers, Visits, Bookings, Payments, Campaigns, Reports, RBAC, Audit Logs | ₹1,95,000 |
| 6 | TRUVI CRM Integration & REST APIs | Bi-directional webhook/API adapter, deduplication, round-robin assignment, retry queue, API docs | ₹75,000 |
| 7 | Analytics, QA, Security & Deployment | GA4/Meta Pixel hooks, RLS policies, security hardening, cross-device QA, cloud deployment & handover | ₹55,000 |
| | **Total One-Time Build Cost** | **Complete turnkey platform (multi-project ready)** | **₹6,80,000** |

*Note: Adding each future project after launch via the built-in multi-project registry requires zero core redevelopment (only plot layout SVG & content onboarding, est. ₹25,000–₹45,000 per project).*

---

## 2. Development Timeline (10 Weeks)

| Phase | Weeks | Deliverables |
|-------|-------|-------------|
| Phase 1: Discovery & Architecture | Week 1 | Schema finalization, TRUVI CRM API contract, master plan vector mapping, UI wireframes |
| Phase 2: Public Website & Master Plan | Weeks 2–4 | Kasmandi Kalan pages, interactive SVG master plan, price/EMI calculator, gallery, location |
| Phase 3: Lead Engine & TRUVI Sync | Weeks 5–6 | Lead capture + UTMs, site visit booking, WhatsApp integration, TRUVI CRM adapter & dedup |
| Phase 4: Admin CRM Dashboard | Weeks 7–8 | All 12 operational modules, live inventory editor, bookings, payments, reports, RBAC, audit logs |
| Phase 5: QA, UAT & Go-Live | Weeks 9–10 | Security audit, mobile testing, staging UAT, production deployment, team training & handover |

---

## 3. Technology Architecture

- **Implemented Stack (Zero Rewrite inside Existing Repo)**: React 19 + TanStack Start + TypeScript + Tailwind CSS v4 + PostgreSQL (Supabase) + REST API v1 + Recharts
- **Optional Future Upgrade Path**: If TRUVI standardizes on a separate NestJS microservice tier, `src/lib/truvi-crm.server.ts` and `src/server/apiV1.ts` cleanly decouple to call NestJS/Next.js endpoints with no schema changes.

---

## 4. Team Composition

- 1 × Solution Architect / Tech Lead (part-time)
- 1 × Senior Full-Stack Engineer (Frontend + Backend + CRM)
- 1 × UI/UX Designer
- 1 × QA & Security Tester (Weeks 8–10)
- 1 × Project Manager / Client Delivery Lead

---

## 5. Recurring Operating Costs (Paid Directly by Client — 100% Ownership)

| Category | Recommended Tier | Est. Monthly Cost |
|----------|-----------------|------------------:|
| **Cloud Hosting** (Vercel Pro / VPS Node + PM2 + SSL) | Production SSR + Edge CDN | ₹1,800 – ₹4,500 / mo |
| **Database** (Supabase Pro — PostgreSQL, Backups, Realtime) | Automated daily backups | ₹2,100 – ₹3,500 / mo |
| **Domain & Business Email** | `.in` / `.com` + Google Workspace | ₹500 – ₹1,200 / mo |
| **WhatsApp Business API** (Interakt / Wati / AiSensy) | Template & follow-up automation | ₹1,500 – ₹4,500 / mo + conversation fees |
| **SMS / OTP Gateway** (MSG91 / Fast2SMS) | Optional verification & reminders | ₹500 – ₹2,000 / mo |
| **Google Maps API** | Basic embed is free; dynamic JS API | ₹0 – ₹2,500 / mo (within free credit tier) |
| **CAPTCHA / Bot Protection** (Cloudflare Turnstile) | Recommended at high ad volume | ₹0 (free tier) |
| **AMC / Post-Launch Maintenance** (Optional) | Bug fixes, backups monitoring, minor UI edits, security patches | ₹18,000 / mo (or ₹1,80,000 / yr) |

---

## 6. Milestone-Wise Payment Schedule

| Milestone | Percentage | Amount (₹) | Trigger |
|-----------|-----------:|-----------:|---------|
| M1: Project Kickoff | 25% | ₹1,70,000 | Contract signing & discovery kickoff |
| M2: Public Website & Master Plan | 25% | ₹1,70,000 | Staging demo of public pages & interactive inventory |
| M3: Admin CRM & TRUVI Integration | 30% | ₹2,04,000 | Working CRM dashboard & live/sandbox CRM push |
| M4: UAT, Deployment & Handover | 20% | ₹1,36,000 | Production launch, source code & credential transfer |
| **Total** | **100%** | **₹6,80,000** | |

---

## 7. Warranty, Support & Ownership Terms

- **Post-Launch Warranty**: **90 days complimentary bug-fix support** covering defects against agreed specifications.
- **Response SLA (Warranty & AMC)**:
  - Critical (Site / Lead capture down): Within 2 hours
  - High (CRM sync / Inventory bug): Within 8 business hours
  - Normal (Minor UI / copy / report request): Within 48 business hours
- **Intellectual Property**: Upon final milestone payment, **100% of source code, database schema, API documentation, master plan SVG assets, and cloud credentials** remain exclusively under TrustOn Developers’ ownership.
- **Training**: Two live onboarding sessions for Admins, Sales Executives, Telecallers, and Accounts teams.
