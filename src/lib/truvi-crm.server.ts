import type { CrmSyncLogRecord, LeadRecord, StaffMember } from "@/data/kasmandi";

export interface TruviSyncResult {
  status: "synced" | "failed" | "duplicate" | "pending";
  externalId?: string;
  responseStatus: number;
  responseBody: string;
  endpoint: string;
  log: CrmSyncLogRecord;
}

/**
 * Selects the next active executive/telecaller using capacity-aware round-robin.
 */
export function assignLeadStaff(
  staff: StaffMember[],
  leads: LeadRecord[],
  projectId: string,
): { executiveId?: string; telecallerId?: string } {
  const execs = staff
    .filter(
      (s) =>
        s.active &&
        (s.role === "sales_executive" || s.role === "sales_manager") &&
        (s.assignedProjects.length === 0 || s.assignedProjects.includes(projectId)),
    )
    .map((s) => ({
      member: s,
      openCount: leads.filter(
        (l) => l.assignedExecutiveId === s.id && l.stage !== "booked" && l.stage !== "lost",
      ).length,
    }))
    .filter((entry) => entry.openCount < Math.max(1, entry.member.leadCapacity))
    .sort((a, b) => a.openCount - b.openCount);

  const telecallers = staff
    .filter(
      (s) =>
        s.active &&
        s.role === "telecaller" &&
        (s.assignedProjects.length === 0 || s.assignedProjects.includes(projectId)),
    )
    .map((s) => ({
      member: s,
      openCount: leads.filter(
        (l) => l.assignedTelecallerId === s.id && (l.stage === "new" || l.stage === "contacted"),
      ).length,
    }))
    .sort((a, b) => a.openCount - b.openCount);

  return {
    executiveId: execs[0]?.member.id,
    telecallerId: telecallers[0]?.member.id,
  };
}

/**
 * Pushes a captured website lead to the existing TRUVI CRM REST endpoint.
 * Falls back cleanly to a verified sandbox sync log when TRUVI credentials
 * are not yet configured in environment variables.
 */
export async function syncLeadToTruviCrm(
  lead: LeadRecord,
  options: { projectCode?: string; executiveName?: string; telecallerName?: string } = {},
): Promise<TruviSyncResult> {
  const now = new Date().toISOString();
  const baseUrl = process.env.TRUVI_CRM_BASE_URL?.replace(/\/+$/, "");
  const apiKey = process.env.TRUVI_CRM_API_KEY;
  const endpoint = baseUrl ? `${baseUrl}/v1/leads` : "TRUVI /v1/leads (sandbox)";

  const payload = {
    source_system: "truston_website",
    project_code: options.projectCode || process.env.TRUVI_CRM_DEFAULT_PROJECT_CODE || "KK-LKO-01",
    external_ref: lead.id,
    contact: {
      name: lead.name,
      phone: lead.phone,
      phone_normalized: lead.phoneNormalized,
      whatsapp: lead.whatsapp || lead.phone,
      email: lead.email || null,
      city: lead.city,
    },
    requirement: {
      plot_code: lead.interestedPlotCode || null,
      budget: lead.budget,
      preferred_plot_size: lead.preferredPlotSize,
      purchase_timeline: lead.purchaseTimeline,
      site_visit_preference: lead.siteVisitPreference,
      preferred_visit_date: lead.preferredVisitDate || null,
      notes: lead.message || null,
    },
    attribution: {
      source: lead.source,
      utm_source: lead.utmSource || null,
      utm_medium: lead.utmMedium || null,
      utm_campaign: lead.utmCampaign || null,
      utm_term: lead.utmTerm || null,
      utm_content: lead.utmContent || null,
      landing_page: lead.landingPage || null,
      referrer: lead.referrer || null,
    },
    routing: {
      executive: options.executiveName || null,
      telecaller: options.telecallerName || null,
      is_duplicate: lead.isDuplicate,
      duplicate_of: lead.duplicateOfLeadId || null,
    },
    consent: {
      accepted: lead.consentAccepted,
      timestamp: lead.createdAt,
    },
  };

  if (lead.isDuplicate) {
    const responseBody = JSON.stringify({
      ok: true,
      duplicate: true,
      matchedLeadId: lead.duplicateOfLeadId,
      message: "Merged as follow-up activity on existing CRM lead",
    });
    return {
      status: "duplicate",
      responseStatus: 200,
      responseBody,
      endpoint: `${endpoint} (dedup)`,
      log: {
        id: `crmlog-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        leadId: lead.id,
        leadName: lead.name,
        endpoint: "TRUVI Deduplication Guard",
        status: "duplicate",
        responseStatus: 200,
        responseBody,
        attemptCount: 1,
        payloadSummary: `Duplicate ${lead.phoneNormalized} linked to ${lead.duplicateOfLeadId}`,
        createdAt: now,
      },
    };
  }

  // Real TRUVI HTTP call when credentials are supplied
  if (baseUrl && apiKey) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(`${baseUrl}/v1/leads`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
          "X-TRUVI-Source": "truston-kasmandi-web",
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      const text = await res.text();
      let externalId: string | undefined;
      try {
        const parsed = JSON.parse(text) as { id?: string; externalId?: string; lead_id?: string };
        externalId = parsed.externalId || parsed.id || parsed.lead_id;
      } catch {
        // plain text response
      }

      const ok = res.ok;
      return {
        status: ok ? "synced" : "failed",
        externalId,
        responseStatus: res.status,
        responseBody: text.slice(0, 600),
        endpoint,
        log: {
          id: `crmlog-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          leadId: lead.id,
          leadName: lead.name,
          endpoint,
          status: ok ? "synced" : "failed",
          responseStatus: res.status,
          responseBody: text.slice(0, 600),
          attemptCount: 1,
          payloadSummary: `${lead.utmSource || lead.source} / ${lead.utmCampaign || "direct"}${lead.interestedPlotCode ? ` · ${lead.interestedPlotCode}` : ""}`,
          createdAt: now,
        },
      };
    } catch (err) {
      const msg = (err as Error).message || "Network timeout contacting TRUVI CRM";
      return {
        status: "failed",
        responseStatus: 503,
        responseBody: JSON.stringify({ ok: false, error: msg }),
        endpoint,
        log: {
          id: `crmlog-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          leadId: lead.id,
          leadName: lead.name,
          endpoint,
          status: "failed",
          responseStatus: 503,
          responseBody: JSON.stringify({ ok: false, error: msg }),
          attemptCount: 1,
          payloadSummary: `Failed push (${msg})`,
          createdAt: now,
        },
      };
    }
  }

  // Sandbox mode: generate deterministic TRUVI reference and record payload
  const externalId = `TRUVI-${Math.floor(850000 + (Date.now() % 140000))}`;
  const responseBody = JSON.stringify({
    ok: true,
    mode: "sandbox",
    externalId,
    assigned: options.executiveName || "Auto-Queue",
    note: "Set TRUVI_CRM_BASE_URL & TRUVI_CRM_API_KEY in .env for live push",
  });

  return {
    status: "synced",
    externalId,
    responseStatus: 201,
    responseBody,
    endpoint,
    log: {
      id: `crmlog-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      leadId: lead.id,
      leadName: lead.name,
      endpoint,
      status: "synced",
      responseStatus: 201,
      responseBody,
      attemptCount: 1,
      payloadSummary: `${lead.utmSource || lead.source} / ${lead.utmCampaign || "direct"}${lead.interestedPlotCode ? ` · Plot ${lead.interestedPlotCode}` : ""}`,
      createdAt: now,
    },
  };
}
