-- =============================================================================
-- Kasmandi Kalan & Multi-Project Real Estate Platform Schema
-- Scalable PostgreSQL / Supabase Migration
-- Company Ownership: TrustOn Developers
-- =============================================================================

-- 1. Extended Roles Enum (RBAC)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'staff_role') THEN
    CREATE TYPE public.staff_role AS ENUM (
      'super_admin',
      'admin',
      'sales_manager',
      'sales_executive',
      'telecaller',
      'accounts',
      'viewer'
    );
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'plot_status') THEN
    CREATE TYPE public.plot_status AS ENUM ('available', 'hold', 'booked', 'sold');
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'lead_stage') THEN
    CREATE TYPE public.lead_stage AS ENUM (
      'new',
      'contacted',
      'qualified',
      'site_visit_scheduled',
      'visited',
      'negotiation',
      'booked',
      'lost'
    );
  END IF;
END $$;

-- 2. Projects (Multi-Project Scalable Foundation)
CREATE TABLE IF NOT EXISTS public.projects (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug              TEXT NOT NULL UNIQUE,
  code              TEXT NOT NULL UNIQUE,
  name              TEXT NOT NULL,
  tagline           TEXT,
  location_label    TEXT NOT NULL,
  city              TEXT NOT NULL DEFAULT 'Lucknow',
  state             TEXT NOT NULL DEFAULT 'Uttar Pradesh',
  status            TEXT NOT NULL DEFAULT 'active', -- active | upcoming | completed
  rera_or_approval  TEXT,
  total_area_acres  NUMERIC(10, 2),
  total_plots       INTEGER NOT NULL DEFAULT 0,
  base_rate_sqft    NUMERIC(12, 2) NOT NULL DEFAULT 1200,
  hero_image_url    TEXT,
  master_plan_meta  JSONB NOT NULL DEFAULT '{}'::jsonb,
  settings          JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Staff Members (Sales Executives, Telecallers, Admins, Accounts)
CREATE TABLE IF NOT EXISTS public.staff_members (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  full_name         TEXT NOT NULL,
  email             TEXT NOT NULL UNIQUE,
  phone             TEXT,
  role              public.staff_role NOT NULL DEFAULT 'sales_executive',
  active            BOOLEAN NOT NULL DEFAULT true,
  lead_capacity     INTEGER NOT NULL DEFAULT 50,
  assigned_projects UUID[] NOT NULL DEFAULT '{}'::uuid[],
  last_assigned_at  TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Plots (Plot-wise Inventory & Master Plan Coordinates)
CREATE TABLE IF NOT EXISTS public.plots (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id        UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  plot_code         TEXT NOT NULL,               -- e.g. KK-A01
  block_name        TEXT NOT NULL,               -- e.g. Block A
  phase             TEXT NOT NULL DEFAULT 'Phase I',
  category          TEXT NOT NULL DEFAULT 'residential', -- residential | corner | commercial | park_facing
  size_sqft         NUMERIC(10, 2) NOT NULL,
  dimensions        TEXT NOT NULL,               -- e.g. 30 × 40 ft
  facing            TEXT NOT NULL DEFAULT 'East',
  road_width_ft     INTEGER NOT NULL DEFAULT 30,
  rate_per_sqft     NUMERIC(12, 2) NOT NULL,
  plc_percent       NUMERIC(5, 2) NOT NULL DEFAULT 0,
  dev_charges       NUMERIC(12, 2) NOT NULL DEFAULT 0,
  total_price       NUMERIC(14, 2) GENERATED ALWAYS AS (
    ROUND((size_sqft * rate_per_sqft) * (1 + plc_percent / 100.0) + dev_charges, 2)
  ) STORED,
  status            public.plot_status NOT NULL DEFAULT 'available',
  map_x             NUMERIC(8, 2) NOT NULL DEFAULT 0,
  map_y             NUMERIC(8, 2) NOT NULL DEFAULT 0,
  map_w             NUMERIC(8, 2) NOT NULL DEFAULT 80,
  map_h             NUMERIC(8, 2) NOT NULL DEFAULT 52,
  notes             TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (project_id, plot_code)
);

CREATE INDEX IF NOT EXISTS idx_plots_project_status ON public.plots(project_id, status);
CREATE INDEX IF NOT EXISTS idx_plots_block ON public.plots(project_id, block_name);

-- 5. Leads (Capture, Attribution, Deduplication, CRM Sync)
CREATE TABLE IF NOT EXISTS public.leads (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id              UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  interested_plot_code    TEXT,
  name                    TEXT NOT NULL,
  phone                   TEXT NOT NULL,
  phone_normalized        TEXT NOT NULL,
  whatsapp                TEXT,
  email                   TEXT,
  city                    TEXT,
  budget                  TEXT,
  preferred_plot_size     TEXT,
  purchase_timeline       TEXT,
  site_visit_preference   TEXT,
  preferred_visit_date    DATE,
  message                 TEXT,
  stage                   public.lead_stage NOT NULL DEFAULT 'new',
  source                  TEXT NOT NULL DEFAULT 'website',
  utm_source              TEXT,
  utm_medium              TEXT,
  utm_campaign            TEXT,
  utm_term                TEXT,
  utm_content             TEXT,
  landing_page            TEXT,
  referrer                TEXT,
  assigned_executive_id   UUID REFERENCES public.staff_members(id) ON DELETE SET NULL,
  assigned_telecaller_id  UUID REFERENCES public.staff_members(id) ON DELETE SET NULL,
  is_duplicate            BOOLEAN NOT NULL DEFAULT false,
  duplicate_of_lead_id    UUID REFERENCES public.leads(id) ON DELETE SET NULL,
  crm_sync_status         TEXT NOT NULL DEFAULT 'pending', -- pending | synced | failed | duplicate
  crm_external_id         TEXT,
  crm_synced_at           TIMESTAMPTZ,
  consent_accepted        BOOLEAN NOT NULL DEFAULT true,
  consent_timestamp       TIMESTAMPTZ NOT NULL DEFAULT now(),
  ip_hash                 TEXT,
  next_followup_at        TIMESTAMPTZ,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_leads_phone_norm ON public.leads(phone_normalized);
CREATE INDEX IF NOT EXISTS idx_leads_stage ON public.leads(stage);
CREATE INDEX IF NOT EXISTS idx_leads_project ON public.leads(project_id);
CREATE INDEX IF NOT EXISTS idx_leads_utm_campaign ON public.leads(utm_campaign);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON public.leads(created_at DESC);

-- 6. Lead Activities / Follow-ups
CREATE TABLE IF NOT EXISTS public.lead_activities (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id           UUID NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  actor_staff_id    UUID REFERENCES public.staff_members(id) ON DELETE SET NULL,
  activity_type     TEXT NOT NULL, -- note | call | whatsapp | stage_change | crm_sync | visit
  summary           TEXT NOT NULL,
  metadata          JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_lead_activities_lead ON public.lead_activities(lead_id, created_at DESC);

-- 7. Site Visits
CREATE TABLE IF NOT EXISTS public.site_visits (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id             UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  lead_id                UUID REFERENCES public.leads(id) ON DELETE SET NULL,
  visitor_name           TEXT NOT NULL,
  visitor_phone          TEXT NOT NULL,
  preferred_plot_code    TEXT,
  scheduled_date         DATE NOT NULL,
  scheduled_slot         TEXT NOT NULL,
  mode                   TEXT NOT NULL DEFAULT 'in_person', -- in_person | video_tour
  pickup_required        BOOLEAN NOT NULL DEFAULT false,
  pickup_address         TEXT,
  assigned_executive_id  UUID REFERENCES public.staff_members(id) ON DELETE SET NULL,
  status                 TEXT NOT NULL DEFAULT 'scheduled', -- scheduled | completed | rescheduled | cancelled | no_show
  feedback               TEXT,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. Bookings
CREATE TABLE IF NOT EXISTS public.bookings (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_code       TEXT NOT NULL UNIQUE,
  project_id         UUID NOT NULL REFERENCES public.projects(id) ON DELETE RESTRICT,
  plot_id            UUID REFERENCES public.plots(id) ON DELETE SET NULL,
  plot_code          TEXT NOT NULL,
  lead_id            UUID REFERENCES public.leads(id) ON DELETE SET NULL,
  customer_name      TEXT NOT NULL,
  customer_phone     TEXT NOT NULL,
  customer_email     TEXT,
  agreed_price       NUMERIC(14, 2) NOT NULL,
  booking_amount     NUMERIC(14, 2) NOT NULL DEFAULT 0,
  payment_plan       TEXT NOT NULL DEFAULT 'construction_linked',
  booking_date       DATE NOT NULL DEFAULT CURRENT_DATE,
  executive_id       UUID REFERENCES public.staff_members(id) ON DELETE SET NULL,
  status             TEXT NOT NULL DEFAULT 'tentative', -- tentative | confirmed | registered | cancelled
  notes              TEXT,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 9. Payments & Collections
CREATE TABLE IF NOT EXISTS public.payments (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id      UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  receipt_no      TEXT NOT NULL UNIQUE,
  amount          NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
  payment_mode    TEXT NOT NULL DEFAULT 'upi', -- upi | bank_transfer | cheque | cash | loan
  reference_no    TEXT,
  milestone       TEXT NOT NULL DEFAULT 'Booking Token',
  paid_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  status          TEXT NOT NULL DEFAULT 'pending', -- pending | verified | bounced
  collected_by    UUID REFERENCES public.staff_members(id) ON DELETE SET NULL,
  notes           TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 10. Campaigns (Marketing Performance & ROI)
CREATE TABLE IF NOT EXISTS public.campaigns (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id      UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  name            TEXT NOT NULL,
  platform        TEXT NOT NULL, -- meta | google | youtube | whatsapp | hoarding | referral
  utm_campaign    TEXT NOT NULL,
  budget_spent    NUMERIC(14, 2) NOT NULL DEFAULT 0,
  start_date      DATE,
  end_date        DATE,
  status          TEXT NOT NULL DEFAULT 'active',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 11. TRUVI CRM Sync Logs
CREATE TABLE IF NOT EXISTS public.crm_sync_logs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id         UUID REFERENCES public.leads(id) ON DELETE CASCADE,
  endpoint        TEXT NOT NULL,
  payload         JSONB NOT NULL DEFAULT '{}'::jsonb,
  response_status INTEGER,
  response_body   TEXT,
  status          TEXT NOT NULL DEFAULT 'pending', -- pending | synced | failed | duplicate
  attempt_count   INTEGER NOT NULL DEFAULT 1,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 12. Audit Logs (Immutable Change History)
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_email     TEXT NOT NULL,
  actor_role      TEXT NOT NULL,
  action          TEXT NOT NULL,
  entity_type     TEXT NOT NULL,
  entity_id       TEXT NOT NULL,
  before_state    JSONB,
  after_state     JSONB,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON public.audit_logs(created_at DESC);

-- 13. Row-Level Security (RLS)
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_sync_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Public read access ONLY for active projects and plot inventory
DROP POLICY IF EXISTS "public_read_projects" ON public.projects;
CREATE POLICY "public_read_projects" ON public.projects
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "public_read_plots" ON public.plots;
CREATE POLICY "public_read_plots" ON public.plots
  FOR SELECT USING (true);

-- Admins / authenticated service-role manage operational tables
DROP POLICY IF EXISTS "admin_all_projects" ON public.projects;
CREATE POLICY "admin_all_projects" ON public.projects
  FOR ALL USING (public.has_role(auth.uid(), 'admin'::public.app_role));

DROP POLICY IF EXISTS "admin_all_plots" ON public.plots;
CREATE POLICY "admin_all_plots" ON public.plots
  FOR ALL USING (public.has_role(auth.uid(), 'admin'::public.app_role));

DROP POLICY IF EXISTS "admin_all_leads" ON public.leads;
CREATE POLICY "admin_all_leads" ON public.leads
  FOR ALL USING (public.has_role(auth.uid(), 'admin'::public.app_role));

DROP POLICY IF EXISTS "admin_all_staff" ON public.staff_members;
CREATE POLICY "admin_all_staff" ON public.staff_members
  FOR ALL USING (public.has_role(auth.uid(), 'admin'::public.app_role));

DROP POLICY IF EXISTS "admin_all_visits" ON public.site_visits;
CREATE POLICY "admin_all_visits" ON public.site_visits
  FOR ALL USING (public.has_role(auth.uid(), 'admin'::public.app_role));

DROP POLICY IF EXISTS "admin_all_bookings" ON public.bookings;
CREATE POLICY "admin_all_bookings" ON public.bookings
  FOR ALL USING (public.has_role(auth.uid(), 'admin'::public.app_role));

DROP POLICY IF EXISTS "admin_all_payments" ON public.payments;
CREATE POLICY "admin_all_payments" ON public.payments
  FOR ALL USING (public.has_role(auth.uid(), 'admin'::public.app_role));

DROP POLICY IF EXISTS "admin_all_campaigns" ON public.campaigns;
CREATE POLICY "admin_all_campaigns" ON public.campaigns
  FOR ALL USING (public.has_role(auth.uid(), 'admin'::public.app_role));

DROP POLICY IF EXISTS "admin_all_crm_logs" ON public.crm_sync_logs;
CREATE POLICY "admin_all_crm_logs" ON public.crm_sync_logs
  FOR ALL USING (public.has_role(auth.uid(), 'admin'::public.app_role));

DROP POLICY IF EXISTS "admin_read_audit_logs" ON public.audit_logs;
CREATE POLICY "admin_read_audit_logs" ON public.audit_logs
  FOR SELECT USING (public.has_role(auth.uid(), 'admin'::public.app_role));

-- 14. Seed Flagship Project: Kasmandi Kalan, Malihabad, Lucknow
INSERT INTO public.projects (
  slug, code, name, tagline, location_label, city, state, status,
  rera_or_approval, total_area_acres, total_plots, base_rate_sqft, hero_image_url
)
VALUES (
  'kasmandi-kalan',
  'KK-LKO-01',
  'Kasmandi Kalan Enclave',
  'Premium Residential Plotted Township in Lucknow’s Western Growth Corridor',
  'Kasmandi Kalan, Malihabad, Lucknow, Uttar Pradesh',
  'Lucknow',
  'Uttar Pradesh',
  'active',
  'Jila Panchayat Approved · Clear Title Deeds',
  18.5,
  60,
  1250,
  '/assets/building-plots.jpg'
)
ON CONFLICT (slug) DO NOTHING;

-- Enable Realtime on live inventory table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'plots'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.plots;
  END IF;
EXCEPTION WHEN OTHERS THEN
  NULL;
END $$;
