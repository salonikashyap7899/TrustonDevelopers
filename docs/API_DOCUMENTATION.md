# REST API v1 Documentation — Kasmandi Kalan Real Estate Platform

Base URL: `https://<your-domain>/api/v1`

Content-Type: `application/json`

---

## 1. Health & CRM Readiness

`GET /api/v1/health`

Returns service status and whether live TRUVI CRM credentials are configured.

**Response `200 OK`**
```json
{
  "ok": true,
  "service": "truston-kasmandi-platform",
  "version": "1.0.0",
  "truviConfigured": true,
  "timestamp": "2026-12-28T07:00:00.000Z"
}
```

---

## 2. List Projects (Multi-Project Catalog)

`GET /api/v1/projects`

**Response `200 OK`**
```json
{
  "ok": true,
  "count": 2,
  "data": [
    {
      "id": "kasmandi-kalan",
      "slug": "kasmandi-kalan",
      "code": "KK-LKO-01",
      "name": "Kasmandi Kalan Enclave",
      "locationLabel": "Kasmandi Kalan, Malihabad, Lucknow, UP",
      "baseRateSqft": 1250,
      "totalAreaAcres": 18.5
    }
  ]
}
```

---

## 3. List Live Plot Inventory

`GET /api/v1/plots`

**Query Parameters (Optional)**
| Param | Example | Description |
|-------|---------|-------------|
| `project` | `kasmandi-kalan` | Filter by project ID |
| `status` | `available` | `available` \| `hold` \| `booked` \| `sold` |
| `block` | `Block A` | Filter by block name |

**Response `200 OK`**
```json
{
  "ok": true,
  "count": 40,
  "data": [
    {
      "id": "plot-kk-a03",
      "projectId": "kasmandi-kalan",
      "plotCode": "KK-A03",
      "blockName": "Block A",
      "phase": "Phase I",
      "category": "residential",
      "sizeSqft": 1200,
      "dimensions": "30 × 40 ft",
      "facing": "East",
      "roadWidthFt": 40,
      "ratePerSqft": 1350,
      "plcPercent": 0,
      "devCharges": 60000,
      "totalPrice": 1680000,
      "status": "available",
      "mapX": 266,
      "mapY": 110,
      "mapW": 78,
      "mapH": 54
    }
  ]
}
```

---

## 4. Ingest Lead (External Ads / Forms / WhatsApp Bots)

`POST /api/v1/leads`

**Request Body**
```json
{
  "projectId": "kasmandi-kalan",
  "interestedPlotCode": "KK-A03",
  "name": "Rajesh Kumar Singh",
  "phone": "+91 94150-22341",
  "whatsapp": "+91 94150-22341",
  "email": "rajesh@example.in",
  "city": "Lucknow",
  "budget": "₹15L – ₹25L",
  "preferredPlotSize": "1,200 sq ft",
  "purchaseTimeline": "Within 30 days",
  "siteVisitPreference": "In-Person Visit",
  "source": "meta_ads",
  "utmSource": "facebook",
  "utmMedium": "paid_social",
  "utmCampaign": "kk_launch_dec26",
  "consentAccepted": true
}
```

**Response `201 Created`**
```json
{
  "ok": true,
  "leadId": "api-MJX92K",
  "phoneNormalized": "9415022341",
  "status": "accepted"
}
```

---

## 5. Incoming TRUVI CRM Webhook

`POST /api/v1/crm/truvi-webhook`

Receives status/follow-up updates back from TRUVI CRM.

**Authentication Header**
- `X-TRUVI-Signature: <TRUVI_CRM_WEBHOOK_SECRET>` (or `Authorization: Bearer <secret>`)

**Response `200 OK`**
```json
{
  "ok": true,
  "received": true,
  "event": "lead.updated",
  "timestamp": "2026-12-28T07:05:00.000Z"
}
```

---

## 6. Internal Typed Server Functions (`src/lib/platform.functions.ts`)

Used directly by the web UI & `/admin/crm`:
- `getPublicCatalog()` — returns public projects & plot inventory (no PII)
- `submitPlatformLead(input)` — validates, rate-limits, deduplicates, assigns staff, syncs to TRUVI CRM, and optionally books a site visit
- `getAdminWorkspaceData()` — hydrates the 12-module admin command center
- `upsertPlot({ plot, actorEmail })` — live add/edit single plot
- `bulkUpdatePlotRates({ projectId, blockName, deltaPerSqft, actorEmail })` — bulk rate adjustment on available/hold plots
- `updateLead({ leadId, stage, assignedExecutiveId, note })` — pipeline & activity updates
- `retryTruviSync({ leadId })` — manual push retry to TRUVI CRM
- `saveStaffMember({ member })` — executive/telecaller/staff management
- `saveSiteVisit({ visit })` — site visit lifecycle updates
- `createBooking({ booking })` — creates booking & auto-locks linked plot + updates lead stage
- `savePayment({ payment })` — records & verifies receipts
- `saveCampaign({ campaign })` — campaign spend & attribution config
- `saveProject({ project })` — registers additional real estate projects
