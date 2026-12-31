import { createServerFn } from "@tanstack/react-start";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Json } from "@/integrations/supabase/types";
import {
  buildDefaultPlots,
  DEFAULT_AUDIT_LOGS,
  DEFAULT_BOOKINGS,
  DEFAULT_CAMPAIGNS,
  DEFAULT_CRM_LOGS,
  DEFAULT_LEADS,
  DEFAULT_PAYMENTS,
  DEFAULT_PROJECTS,
  DEFAULT_STAFF,
  DEFAULT_VISITS,
  type AuditLogRecord,
  type BookingRecord,
  type CampaignRecord,
  type CrmSyncLogRecord,
  type LeadRecord,
  type LeadStage,
  type PaymentRecord,
  type PlatformProject,
  type PlotRecord,
  type SiteVisitRecord,
  type StaffMember,
} from "@/data/kasmandi";
import { calculatePlotPrice, normalizeIndianPhone } from "@/lib/pricing";
import { checkRateLimit, leadSubmissionSchema, type LeadSubmissionInput } from "@/lib/security";
import { assignLeadStaff, syncLeadToTruviCrm } from "@/lib/truvi-crm.server";

const KEYS = {
  projects: "platform.projects",
  plots: "platform.plots",
  leads: "platform.leads",
  staff: "platform.staff",
  visits: "platform.visits",
  bookings: "platform.bookings",
  payments: "platform.payments",
  campaigns: "platform.campaigns",
  crmLogs: "platform.crm_logs",
  auditLogs: "platform.audit_logs",
} as const;

const LABELS: Record<keyof typeof KEYS, string> = {
  projects: "Platform — Projects Registry",
  plots: "Platform — Plot Inventory",
  leads: "Platform — Leads & Pipeline",
  staff: "Platform — Staff & Roles",
  visits: "Platform — Site Visits",
  bookings: "Platform — Bookings",
  payments: "Platform — Payments & Collections",
  campaigns: "Platform — Campaigns",
  crmLogs: "Platform — TRUVI CRM Sync Logs",
  auditLogs: "Platform — Audit Logs",
};

// In-memory fallback cache if Supabase is temporarily unreachable during SSR/local dev
const memoryCache = new Map<string, unknown>();

async function readCollection<T>(name: keyof typeof KEYS, fallback: () => T): Promise<T> {
  const key = KEYS[name];
  try {
    const { data, error } = await supabaseAdmin
      .from("site_content")
      .select("data")
      .eq("key", key)
      .maybeSingle();

    if (!error && data?.data && Array.isArray(data.data)) {
      memoryCache.set(key, data.data);
      return data.data as unknown as T;
    }
  } catch (err) {
    console.warn(`[platform] readCollection(${key}) fallback:`, (err as Error).message);
  }
  if (memoryCache.has(key)) return memoryCache.get(key) as T;
  const seeded = fallback();
  memoryCache.set(key, seeded);
  return seeded;
}

async function writeCollection<T>(name: keyof typeof KEYS, value: T): Promise<void> {
  const key = KEYS[name];
  memoryCache.set(key, value);
  try {
    const { error } = await supabaseAdmin.from("site_content").upsert(
      {
        key,
        label: LABELS[name],
        data: value as unknown as Json,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" },
    );
    if (error) {
      console.warn(`[platform] writeCollection(${key}) warning:`, error.message);
    }
  } catch (err) {
    console.warn(`[platform] writeCollection(${key}) exception:`, (err as Error).message);
  }
}

async function appendAudit(entry: Omit<AuditLogRecord, "id" | "createdAt">): Promise<void> {
  const logs = await readCollection<AuditLogRecord[]>("auditLogs", () => DEFAULT_AUDIT_LOGS);
  const next: AuditLogRecord[] = [
    {
      ...entry,
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      createdAt: new Date().toISOString(),
    },
    ...logs,
  ].slice(0, 250);
  await writeCollection("auditLogs", next);
}

// ─── Public Reads (NO PII exposed) ───────────────────────────────────────────

export const getPublicCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const [projects, plots] = await Promise.all([
    readCollection<PlatformProject[]>("projects", () => DEFAULT_PROJECTS),
    readCollection<PlotRecord[]>("plots", buildDefaultPlots),
  ]);
  return { projects, plots };
});

// ─── Public Lead & Site Visit Capture (with Spam Guard + Dedup + TRUVI Sync) ─

export const submitPlatformLead = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown): LeadSubmissionInput => {
    return leadSubmissionSchema.parse(raw);
  })
  .handler(async ({ data }) => {
    // Rate limit per normalized phone/project
    const phoneNorm = normalizeIndianPhone(data.phone);
    if (!checkRateLimit(`lead:${phoneNorm || data.name}`, 6, 60_000)) {
      throw new Error("Too many requests submitted recently. Please try again in a minute.");
    }

    const [projects, leads, staff, crmLogs] = await Promise.all([
      readCollection<PlatformProject[]>("projects", () => DEFAULT_PROJECTS),
      readCollection<LeadRecord[]>("leads", () => DEFAULT_LEADS),
      readCollection<StaffMember[]>("staff", () => DEFAULT_STAFF),
      readCollection<CrmSyncLogRecord[]>("crmLogs", () => DEFAULT_CRM_LOGS),
    ]);

    const project = projects.find((p) => p.id === data.projectId || p.slug === data.projectId) ?? projects[0];
    const now = new Date().toISOString();

    // Duplicate detection on normalized 10-digit Indian phone
    const existing = phoneNorm
      ? leads.find((l) => l.phoneNormalized === phoneNorm && l.projectId === project.id)
      : undefined;

    const assigned = assignLeadStaff(staff, leads, project.id);
    const execMember = staff.find((s) => s.id === (existing?.assignedExecutiveId || assigned.executiveId));
    const tcMember = staff.find((s) => s.id === (existing?.assignedTelecallerId || assigned.telecallerId));

    const newLead: LeadRecord = {
      id: `lead-${Date.now().toString(36).toUpperCase()}`,
      projectId: project.id,
      interestedPlotCode: data.interestedPlotCode || undefined,
      name: data.name,
      phone: data.phone,
      phoneNormalized: phoneNorm,
      whatsapp: data.whatsapp || data.phone,
      email: data.email || undefined,
      city: data.city || "Lucknow",
      budget: data.budget || "Not specified",
      preferredPlotSize: data.preferredPlotSize || "Any size",
      purchaseTimeline: data.purchaseTimeline || "1 – 3 months",
      siteVisitPreference: data.siteVisitPreference || "In-Person Visit",
      preferredVisitDate: data.preferredVisitDate || undefined,
      message: data.message || undefined,
      stage: data.preferredVisitDate ? "site_visit_scheduled" : "new",
      source: data.source || "website",
      utmSource: data.utmSource || undefined,
      utmMedium: data.utmMedium || undefined,
      utmCampaign: data.utmCampaign || undefined,
      utmTerm: data.utmTerm || undefined,
      utmContent: data.utmContent || undefined,
      landingPage: data.landingPage || undefined,
      referrer: data.referrer || undefined,
      assignedExecutiveId: existing?.assignedExecutiveId || assigned.executiveId,
      assignedTelecallerId: existing?.assignedTelecallerId || assigned.telecallerId,
      isDuplicate: Boolean(existing),
      duplicateOfLeadId: existing?.id,
      crmSyncStatus: existing ? "duplicate" : "pending",
      consentAccepted: true,
      activities: [
        {
          id: `act-${Date.now()}`,
          type: "assignment",
          summary: existing
            ? `Duplicate enquiry linked to ${existing.id} (same phone ${phoneNorm}).`
            : `Auto-assigned to ${execMember?.fullName || "Sales Pool"} & ${tcMember?.fullName || "Telecaller Pool"}.`,
          actor: "Routing Engine",
          createdAt: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };

    // Push to TRUVI CRM adapter
    const syncResult = await syncLeadToTruviCrm(newLead, {
      projectCode: project.code,
      executiveName: execMember?.fullName,
      telecallerName: tcMember?.fullName,
    });

    newLead.crmSyncStatus = syncResult.status;
    newLead.crmExternalId = syncResult.externalId;
    newLead.crmSyncedAt = syncResult.status === "synced" ? now : undefined;
    newLead.activities.unshift({
      id: `act-sync-${Date.now()}`,
      type: "crm_sync",
      summary:
        syncResult.status === "duplicate"
          ? `Deduplication guard matched ${existing?.id}.`
          : syncResult.status === "synced"
            ? `Synced to TRUVI CRM (${syncResult.externalId || "OK"}).`
            : `TRUVI CRM push queued for retry (HTTP ${syncResult.responseStatus}).`,
      actor: "TRUVI Adapter",
      createdAt: now,
    });

    await writeCollection("leads", [newLead, ...leads]);
    await writeCollection("crmLogs", [syncResult.log, ...crmLogs].slice(0, 200));

    // Automatically create a site visit entry when a date is requested
    let visitId: string | undefined;
    if (data.preferredVisitDate) {
      const visits = await readCollection<SiteVisitRecord[]>("visits", () => DEFAULT_VISITS);
      visitId = `vis-${Date.now().toString(36).toUpperCase()}`;
      const newVisit: SiteVisitRecord = {
        id: visitId,
        projectId: project.id,
        leadId: newLead.id,
        visitorName: data.name,
        visitorPhone: data.phone,
        preferredPlotCode: data.interestedPlotCode || undefined,
        scheduledDate: data.preferredVisitDate,
        scheduledSlot: data.preferredVisitSlot || "10:30 AM – 12:00 PM",
        mode: data.siteVisitPreference.toLowerCase().includes("video") ? "video_tour" : "in_person",
        pickupRequired: Boolean(data.pickupRequired),
        pickupAddress: data.pickupAddress || undefined,
        assignedExecutiveId: newLead.assignedExecutiveId,
        status: "scheduled",
        createdAt: now,
      };
      await writeCollection("visits", [newVisit, ...visits]);
    }

    // Mirror into legacy contact_submissions for unified visibility
    try {
      await supabaseAdmin.from("contact_submissions").insert({
        name: data.name,
        email: data.email || null,
        phone: data.phone,
        source: `${project.slug}:${data.source || "website"}`,
        message: `[${project.name}] Plot: ${data.interestedPlotCode || "Any"} | Budget: ${data.budget} | Size: ${data.preferredPlotSize} | Timeline: ${data.purchaseTimeline} | Visit: ${data.siteVisitPreference}${data.preferredVisitDate ? ` (${data.preferredVisitDate})` : ""}${data.message ? ` | Note: ${data.message}` : ""}`,
      });
    } catch {
      // Non-fatal mirror
    }

    return {
      success: true,
      leadId: newLead.id,
      visitId,
      isDuplicate: newLead.isDuplicate,
      crmSyncStatus: newLead.crmSyncStatus,
      crmExternalId: newLead.crmExternalId,
      assignedExecutive: execMember?.fullName || "Senior Property Advisor",
    };
  });

// ─── Admin Console Bootstrap ─────────────────────────────────────────────────

export const getAdminWorkspaceData = createServerFn({ method: "GET" }).handler(async () => {
  const [projects, plots, leads, staff, visits, bookings, payments, campaigns, crmLogs, auditLogs] =
    await Promise.all([
      readCollection<PlatformProject[]>("projects", () => DEFAULT_PROJECTS),
      readCollection<PlotRecord[]>("plots", buildDefaultPlots),
      readCollection<LeadRecord[]>("leads", () => DEFAULT_LEADS),
      readCollection<StaffMember[]>("staff", () => DEFAULT_STAFF),
      readCollection<SiteVisitRecord[]>("visits", () => DEFAULT_VISITS),
      readCollection<BookingRecord[]>("bookings", () => DEFAULT_BOOKINGS),
      readCollection<PaymentRecord[]>("payments", () => DEFAULT_PAYMENTS),
      readCollection<CampaignRecord[]>("campaigns", () => DEFAULT_CAMPAIGNS),
      readCollection<CrmSyncLogRecord[]>("crmLogs", () => DEFAULT_CRM_LOGS),
      readCollection<AuditLogRecord[]>("auditLogs", () => DEFAULT_AUDIT_LOGS),
    ]);

  return {
    projects,
    plots,
    leads,
    staff,
    visits,
    bookings,
    payments,
    campaigns,
    crmLogs,
    auditLogs,
    truviConfigured: Boolean(process.env.TRUVI_CRM_BASE_URL && process.env.TRUVI_CRM_API_KEY),
  };
});

// ─── Inventory Mutations (Live Updates Without Developer Intervention) ────────

export const upsertPlot = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => raw as { plot: Partial<PlotRecord> & { plotCode: string; projectId: string }; actorEmail?: string })
  .handler(async ({ data }) => {
    const plots = await readCollection<PlotRecord[]>("plots", buildDefaultPlots);
    const now = new Date().toISOString();
    const idx = plots.findIndex((p) => p.id === data.plot.id || (p.projectId === data.plot.projectId && p.plotCode === data.plot.plotCode));

    const sizeSqft = Number(data.plot.sizeSqft ?? plots[idx]?.sizeSqft ?? 1200);
    const ratePerSqft = Number(data.plot.ratePerSqft ?? plots[idx]?.ratePerSqft ?? 1250);
    const plcPercent = Number(data.plot.plcPercent ?? plots[idx]?.plcPercent ?? 0);
    const devCharges = Number(data.plot.devCharges ?? plots[idx]?.devCharges ?? Math.round(sizeSqft * 50));
    const totalPrice = calculatePlotPrice({ sizeSqft, ratePerSqft, plcPercent, devCharges }).subtotal;

    let saved: PlotRecord;
    if (idx >= 0) {
      saved = {
        ...plots[idx],
        ...data.plot,
        sizeSqft,
        ratePerSqft,
        plcPercent,
        devCharges,
        totalPrice,
        updatedAt: now,
      };
      plots[idx] = saved;
    } else {
      saved = {
        id: `plot-${data.plot.plotCode.toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
        projectId: data.plot.projectId,
        plotCode: data.plot.plotCode.toUpperCase(),
        blockName: data.plot.blockName || "Block A",
        phase: data.plot.phase || "Phase I",
        category: data.plot.category || "residential",
        sizeSqft,
        dimensions: data.plot.dimensions || "30 × 40 ft",
        facing: data.plot.facing || "East",
        roadWidthFt: Number(data.plot.roadWidthFt ?? 30),
        ratePerSqft,
        plcPercent,
        devCharges,
        totalPrice,
        status: data.plot.status || "available",
        mapX: Number(data.plot.mapX ?? 90),
        mapY: Number(data.plot.mapY ?? 680),
        mapW: Number(data.plot.mapW ?? 78),
        mapH: Number(data.plot.mapH ?? 54),
        notes: data.plot.notes,
        updatedAt: now,
      };
      plots.push(saved);
    }

    await writeCollection("plots", plots);
    await appendAudit({
      actorEmail: data.actorEmail || "trustondevelopers@gmail.com",
      actorRole: "admin",
      action: idx >= 0 ? "PLOT_UPDATED" : "PLOT_CREATED",
      entityType: "plot",
      entityId: saved.plotCode,
      summary: `${saved.plotCode}: ${saved.status.toUpperCase()} · ₹${saved.ratePerSqft}/sqft · Total ₹${saved.totalPrice.toLocaleString("en-IN")}`,
    });

    return saved;
  });

export const bulkUpdatePlotRates = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => raw as { projectId: string; blockName: string; deltaPerSqft: number; actorEmail?: string })
  .handler(async ({ data }) => {
    const plots = await readCollection<PlotRecord[]>("plots", buildDefaultPlots);
    const now = new Date().toISOString();
    let updatedCount = 0;

    const next = plots.map((p) => {
      if (p.projectId !== data.projectId) return p;
      if (data.blockName !== "ALL" && p.blockName !== data.blockName) return p;
      if (p.status === "sold" || p.status === "booked") return p;
      const newRate = Math.max(100, p.ratePerSqft + Number(data.deltaPerSqft || 0));
      updatedCount++;
      return {
        ...p,
        ratePerSqft: newRate,
        totalPrice: calculatePlotPrice({
          sizeSqft: p.sizeSqft,
          ratePerSqft: newRate,
          plcPercent: p.plcPercent,
          devCharges: p.devCharges,
        }).subtotal,
        updatedAt: now,
      };
    });

    await writeCollection("plots", next);
    await appendAudit({
      actorEmail: data.actorEmail || "trustondevelopers@gmail.com",
      actorRole: "admin",
      action: "PLOT_BULK_RATE_UPDATE",
      entityType: "inventory",
      entityId: `${data.projectId}:${data.blockName}`,
      summary: `Adjusted ${updatedCount} available/hold plots by ${data.deltaPerSqft >= 0 ? "+" : ""}₹${data.deltaPerSqft}/sqft.`,
    });

    return { updatedCount, plots: next };
  });

// ─── Lead Pipeline Mutations ─────────────────────────────────────────────────

export const updateLead = createServerFn({ method: "POST" })
  .inputValidator(
    (raw: unknown) =>
      raw as {
        leadId: string;
        stage?: LeadStage;
        assignedExecutiveId?: string;
        assignedTelecallerId?: string;
        nextFollowupAt?: string;
        note?: string;
        actorName?: string;
      },
  )
  .handler(async ({ data }) => {
    const leads = await readCollection<LeadRecord[]>("leads", () => DEFAULT_LEADS);
    const idx = leads.findIndex((l) => l.id === data.leadId);
    if (idx < 0) throw new Error("Lead not found");

    const now = new Date().toISOString();
    const lead = { ...leads[idx], activities: [...leads[idx].activities] };

    if (data.stage && data.stage !== lead.stage) {
      lead.activities.unshift({
        id: `act-${Date.now()}`,
        type: "stage_change",
        summary: `Moved pipeline stage from ${lead.stage} → ${data.stage}`,
        actor: data.actorName || "Admin",
        createdAt: now,
      });
      lead.stage = data.stage;
    }
    if (data.assignedExecutiveId !== undefined) lead.assignedExecutiveId = data.assignedExecutiveId;
    if (data.assignedTelecallerId !== undefined) lead.assignedTelecallerId = data.assignedTelecallerId;
    if (data.nextFollowupAt !== undefined) lead.nextFollowupAt = data.nextFollowupAt;
    if (data.note?.trim()) {
      lead.activities.unshift({
        id: `act-n-${Date.now()}`,
        type: "note",
        summary: data.note.trim(),
        actor: data.actorName || "Admin",
        createdAt: now,
      });
    }
    lead.updatedAt = now;
    leads[idx] = lead;

    await writeCollection("leads", leads);
    return lead;
  });

export const retryTruviSync = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => raw as { leadId: string })
  .handler(async ({ data }) => {
    const [leads, projects, staff, crmLogs] = await Promise.all([
      readCollection<LeadRecord[]>("leads", () => DEFAULT_LEADS),
      readCollection<PlatformProject[]>("projects", () => DEFAULT_PROJECTS),
      readCollection<StaffMember[]>("staff", () => DEFAULT_STAFF),
      readCollection<CrmSyncLogRecord[]>("crmLogs", () => DEFAULT_CRM_LOGS),
    ]);

    const idx = leads.findIndex((l) => l.id === data.leadId);
    if (idx < 0) throw new Error("Lead not found");
    const lead = { ...leads[idx], isDuplicate: false };
    const project = projects.find((p) => p.id === lead.projectId);
    const exec = staff.find((s) => s.id === lead.assignedExecutiveId);
    const tc = staff.find((s) => s.id === lead.assignedTelecallerId);

    const res = await syncLeadToTruviCrm(lead, {
      projectCode: project?.code,
      executiveName: exec?.fullName,
      telecallerName: tc?.fullName,
    });

    lead.crmSyncStatus = res.status;
    lead.crmExternalId = res.externalId || lead.crmExternalId;
    lead.crmSyncedAt = res.status === "synced" ? new Date().toISOString() : lead.crmSyncedAt;
    lead.activities = [
      {
        id: `act-retry-${Date.now()}`,
        type: "crm_sync",
        summary: `Manual TRUVI re-sync: ${res.status.toUpperCase()} (${res.externalId || res.responseStatus})`,
        actor: "TRUVI Console",
        createdAt: new Date().toISOString(),
      },
      ...lead.activities,
    ];
    leads[idx] = lead;

    await writeCollection("leads", leads);
    await writeCollection("crmLogs", [res.log, ...crmLogs].slice(0, 200));
    return { lead, log: res.log };
  });

// ─── Staff, Visits, Bookings, Payments, Campaigns, Projects ──────────────────

export const saveStaffMember = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => raw as { member: StaffMember; actorEmail?: string })
  .handler(async ({ data }) => {
    const staff = await readCollection<StaffMember[]>("staff", () => DEFAULT_STAFF);
    const idx = staff.findIndex((s) => s.id === data.member.id);
    if (idx >= 0) staff[idx] = data.member;
    else staff.push(data.member);
    await writeCollection("staff", staff);
    await appendAudit({
      actorEmail: data.actorEmail || "trustondevelopers@gmail.com",
      actorRole: "admin",
      action: idx >= 0 ? "STAFF_UPDATED" : "STAFF_ADDED",
      entityType: "staff",
      entityId: data.member.id,
      summary: `${data.member.fullName} (${data.member.role}) — ${data.member.active ? "Active" : "Inactive"}`,
    });
    return staff;
  });

export const saveSiteVisit = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => raw as { visit: SiteVisitRecord })
  .handler(async ({ data }) => {
    const visits = await readCollection<SiteVisitRecord[]>("visits", () => DEFAULT_VISITS);
    const idx = visits.findIndex((v) => v.id === data.visit.id);
    if (idx >= 0) visits[idx] = data.visit;
    else visits.unshift(data.visit);
    await writeCollection("visits", visits);
    return visits;
  });

export const createBooking = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => raw as { booking: Omit<BookingRecord, "id" | "bookingCode" | "createdAt">; actorEmail?: string })
  .handler(async ({ data }) => {
    const [bookings, plots, leads] = await Promise.all([
      readCollection<BookingRecord[]>("bookings", () => DEFAULT_BOOKINGS),
      readCollection<PlotRecord[]>("plots", buildDefaultPlots),
      readCollection<LeadRecord[]>("leads", () => DEFAULT_LEADS),
    ]);
    const now = new Date().toISOString();
    const seq = String(bookings.length + 1).padStart(3, "0");
    const newBooking: BookingRecord = {
      ...data.booking,
      id: `bk-${Date.now()}`,
      bookingCode: `KK-BK-2026-${seq}`,
      createdAt: now,
    };
    bookings.unshift(newBooking);

    // Sync plot status automatically
    const plotIdx = plots.findIndex((p) => p.id === newBooking.plotId || p.plotCode === newBooking.plotCode);
    if (plotIdx >= 0) {
      plots[plotIdx] = {
        ...plots[plotIdx],
        status: newBooking.status === "cancelled" ? "available" : "booked",
        updatedAt: now,
      };
      await writeCollection("plots", plots);
    }

    // Update linked lead stage to booked
    if (newBooking.leadId) {
      const leadIdx = leads.findIndex((l) => l.id === newBooking.leadId);
      if (leadIdx >= 0) {
        leads[leadIdx] = { ...leads[leadIdx], stage: "booked", updatedAt: now };
        await writeCollection("leads", leads);
      }
    }

    await writeCollection("bookings", bookings);
    await appendAudit({
      actorEmail: data.actorEmail || "trustondevelopers@gmail.com",
      actorRole: "admin",
      action: "BOOKING_CREATED",
      entityType: "booking",
      entityId: newBooking.bookingCode,
      summary: `${newBooking.plotCode} booked for ${newBooking.customerName} (₹${newBooking.agreedPrice.toLocaleString("en-IN")}).`,
    });
    return { bookings, plots };
  });

export const savePayment = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => raw as { payment: PaymentRecord; actorEmail?: string })
  .handler(async ({ data }) => {
    const payments = await readCollection<PaymentRecord[]>("payments", () => DEFAULT_PAYMENTS);
    const idx = payments.findIndex((p) => p.id === data.payment.id);
    if (idx >= 0) payments[idx] = data.payment;
    else payments.unshift(data.payment);
    await writeCollection("payments", payments);
    await appendAudit({
      actorEmail: data.actorEmail || "accounts@trustondevelopers.in",
      actorRole: "accounts",
      action: idx >= 0 ? "PAYMENT_STATUS_UPDATED" : "PAYMENT_RECORDED",
      entityType: "payment",
      entityId: data.payment.receiptNo,
      summary: `${data.payment.customerName} · ₹${data.payment.amount.toLocaleString("en-IN")} (${data.payment.status})`,
    });
    return payments;
  });

export const saveCampaign = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => raw as { campaign: CampaignRecord })
  .handler(async ({ data }) => {
    const campaigns = await readCollection<CampaignRecord[]>("campaigns", () => DEFAULT_CAMPAIGNS);
    const idx = campaigns.findIndex((c) => c.id === data.campaign.id);
    if (idx >= 0) campaigns[idx] = data.campaign;
    else campaigns.unshift(data.campaign);
    await writeCollection("campaigns", campaigns);
    return campaigns;
  });

export const saveProject = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => raw as { project: Partial<PlatformProject> & { name: string; slug: string; code: string }; actorEmail?: string })
  .handler(async ({ data }) => {
    const projects = await readCollection<PlatformProject[]>("projects", () => DEFAULT_PROJECTS);
    const idx = projects.findIndex((p) => p.slug === data.project.slug || p.id === data.project.id);
    if (idx >= 0) {
      projects[idx] = { ...projects[idx], ...data.project };
    } else {
      const template = projects[0];
      projects.push({
        ...template,
        ...data.project,
        id: data.project.slug,
        status: data.project.status || "upcoming",
      });
    }
    await writeCollection("projects", projects);
    await appendAudit({
      actorEmail: data.actorEmail || "trustondevelopers@gmail.com",
      actorRole: "super_admin",
      action: idx >= 0 ? "PROJECT_UPDATED" : "PROJECT_CREATED",
      entityType: "project",
      entityId: data.project.code,
      summary: `${data.project.name} (${data.project.code}) saved in multi-project registry.`,
    });
    return projects;
  });
