import {
  buildDefaultPlots,
  DEFAULT_PROJECTS,
  type BookingRecord,
  type LeadRecord,
  type PaymentRecord,
  type PlotRecord,
  type PlatformProject,
  type SiteVisitRecord,
} from "@/data/kasmandi";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { leadSubmissionSchema } from "@/lib/security";
import { normalizeIndianPhone } from "@/lib/pricing";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

async function readSiteContentArray<T>(key: string, fallback: () => T): Promise<T> {
  try {
    const { data } = await supabaseAdmin
      .from("site_content")
      .select("data")
      .eq("key", key)
      .maybeSingle();
    if (data?.data && Array.isArray(data.data)) return data.data as unknown as T;
  } catch {
    // Fallback below
  }
  return fallback();
}

/**
 * REST API handler mounted inside src/server.ts for external CRM,
 * webhook, analytics, and multi-project mobile/partner integrations.
 * Supports both `/api/v1/*` and `/api/*` paths.
 */
export async function handleApiV1Request(request: Request): Promise<Response | null> {
  const url = new URL(request.url);
  if (!url.pathname.startsWith("/api/v1/") && !url.pathname.startsWith("/api/")) return null;

  // Normalize `/api/v1/<rest>` and `/api/<rest>` to `/<rest>`
  const route = url.pathname.replace(/^\/api\/v1\//, "/").replace(/^\/api\//, "/");

  // Health Check
  if (route === "/health" && request.method === "GET") {
    return jsonResponse({
      ok: true,
      service: "truston-kasmandi-platform",
      version: "1.0.0",
      truviConfigured: Boolean(process.env.TRUVI_CRM_BASE_URL && process.env.TRUVI_CRM_API_KEY),
      timestamp: new Date().toISOString(),
    });
  }

  // GET /api/projects (and /api/v1/projects)
  if (route === "/projects" && request.method === "GET") {
    const projects = await readSiteContentArray<PlatformProject[]>(
      "platform.projects",
      () => DEFAULT_PROJECTS,
    );
    return jsonResponse({ ok: true, count: projects.length, data: projects });
  }

  // GET /api/inventory & GET /api/plots (Filterable by project, block, status)
  if ((route === "/plots" || route === "/inventory") && request.method === "GET") {
    const project = url.searchParams.get("project");
    const status = url.searchParams.get("status");
    const block = url.searchParams.get("block");
    let plots = await readSiteContentArray<PlotRecord[]>("platform.plots", buildDefaultPlots);
    if (project) plots = plots.filter((p) => p.projectId === project);
    if (status) plots = plots.filter((p) => p.status === status);
    if (block) plots = plots.filter((p) => p.blockName.toLowerCase() === block.toLowerCase());
    return jsonResponse({
      ok: true,
      count: plots.length,
      summary: {
        available: plots.filter((p) => p.status === "available").length,
        hold: plots.filter((p) => p.status === "hold").length,
        booked: plots.filter((p) => p.status === "booked").length,
        sold: plots.filter((p) => p.status === "sold").length,
      },
      data: plots,
    });
  }

  // GET /api/plots/{plot_id}
  if (route.startsWith("/plots/") && request.method === "GET") {
    const plotParam = decodeURIComponent(route.replace(/^\/plots\//, "")).trim().toLowerCase();
    const plots = await readSiteContentArray<PlotRecord[]>("platform.plots", buildDefaultPlots);
    const plot = plots.find(
      (p) => p.id.toLowerCase() === plotParam || p.plotCode.toLowerCase() === plotParam,
    );
    if (!plot) {
      return jsonResponse({ ok: false, error: `Plot '${plotParam}' not found` }, 404);
    }
    return jsonResponse({ ok: true, data: plot });
  }

  // POST /api/leads — REST Lead Ingestion Endpoint (Meta Ads, Google, WhatsApp Bot, Web)
  if (route === "/leads" && request.method === "POST") {
    try {
      const payload = await request.json();
      const parsed = leadSubmissionSchema.safeParse({
        ...payload,
        consentAccepted: payload?.consentAccepted ?? true,
      });
      if (!parsed.success) {
        return jsonResponse({ ok: false, error: "Validation failed", details: parsed.error.flatten() }, 400);
      }
      const phoneNormalized = normalizeIndianPhone(parsed.data.phone);
      const leadId = `api-${Date.now().toString(36).toUpperCase()}`;

      await supabaseAdmin.from("contact_submissions").insert({
        name: parsed.data.name,
        email: parsed.data.email || null,
        phone: parsed.data.phone,
        source: `api_v1:${parsed.data.source || "external"}`,
        message: `[REST API] Project: ${parsed.data.projectId} | City: ${parsed.data.city} | Plot: ${parsed.data.interestedPlotCode || "Any"} | PhoneNorm: ${phoneNormalized} | Budget: ${parsed.data.budget} | UTM: ${parsed.data.utmSource || "-"}/${parsed.data.utmCampaign || "-"}`,
      });

      return jsonResponse({ ok: true, leadId, phoneNormalized, status: "accepted" }, 201);
    } catch (err) {
      return jsonResponse({ ok: false, error: (err as Error).message || "Invalid JSON" }, 400);
    }
  }

  // POST /api/site-visits — Schedule a site visit via REST API
  if (route === "/site-visits" && request.method === "POST") {
    try {
      const body = await request.json();
      const visitorName = String(body?.visitorName || body?.name || "").trim();
      const visitorPhone = String(body?.visitorPhone || body?.phone || "").trim();
      if (!visitorName || !visitorPhone) {
        return jsonResponse({ ok: false, error: "visitorName and visitorPhone are required" }, 400);
      }
      const visitId = `vst-${Date.now().toString(36).toUpperCase()}`;
      const record: SiteVisitRecord = {
        id: visitId,
        projectId: String(body?.projectId || "kasmandi-kalan"),
        leadId: body?.leadId ? String(body.leadId) : undefined,
        visitorName,
        visitorPhone,
        preferredPlotCode: body?.preferredPlotCode ? String(body.preferredPlotCode) : undefined,
        scheduledDate: String(body?.scheduledDate || new Date().toISOString().split("T")[0]),
        scheduledSlot: String(body?.scheduledSlot || "10:30 AM – 12:00 PM"),
        mode: body?.mode === "video_tour" ? "video_tour" : "in_person",
        pickupRequired: Boolean(body?.pickupRequired),
        pickupAddress: body?.pickupAddress ? String(body.pickupAddress) : undefined,
        status: "scheduled",
        createdAt: new Date().toISOString(),
      };
      return jsonResponse({ ok: true, visitId, data: record }, 201);
    } catch (err) {
      return jsonResponse({ ok: false, error: (err as Error).message || "Invalid JSON" }, 400);
    }
  }

  // POST /api/bookings — Booking enquiry with server-side plot availability check
  if (route === "/bookings" && request.method === "POST") {
    try {
      const body = await request.json();
      const plotRef = String(body?.plotId || body?.plotCode || "").trim().toLowerCase();
      const customerName = String(body?.customerName || body?.name || "").trim();
      const customerPhone = String(body?.customerPhone || body?.phone || "").trim();
      if (!plotRef || !customerName || !customerPhone) {
        return jsonResponse({ ok: false, error: "plotId/plotCode, customerName, and customerPhone are required" }, 400);
      }
      const plots = await readSiteContentArray<PlotRecord[]>("platform.plots", buildDefaultPlots);
      const plot = plots.find(
        (p) => p.id.toLowerCase() === plotRef || p.plotCode.toLowerCase() === plotRef,
      );
      if (!plot) {
        return jsonResponse({ ok: false, error: "Plot not found" }, 404);
      }
      if (plot.status !== "available") {
        return jsonResponse(
          { ok: false, error: `Plot ${plot.plotCode} is currently '${plot.status}' and cannot be booked.` },
          409,
        );
      }
      const bookingCode = `BK-${Date.now().toString(36).toUpperCase()}`;
      const booking: BookingRecord = {
        id: `bkg-${Date.now().toString(36).toLowerCase()}`,
        bookingCode,
        projectId: plot.projectId,
        plotId: plot.id,
        plotCode: plot.plotCode,
        customerName,
        customerPhone,
        customerEmail: body?.customerEmail ? String(body.customerEmail) : undefined,
        agreedPrice: Number(body?.agreedPrice) || plot.totalPrice,
        bookingAmount: Number(body?.bookingAmount) || Math.round(plot.totalPrice * 0.1),
        paymentPlan: String(body?.paymentPlan || "30–90 Day Standard"),
        bookingDate: new Date().toISOString().split("T")[0],
        status: "tentative",
        notes: "Created via REST API — subject to payment verification & authorised team allotment.",
        createdAt: new Date().toISOString(),
      };
      return jsonResponse({ ok: true, bookingCode, data: booking }, 201);
    } catch (err) {
      return jsonResponse({ ok: false, error: (err as Error).message || "Invalid JSON" }, 400);
    }
  }

  // GET /api/dashboard/reports — Executive KPI summary report
  if (route === "/dashboard/reports" && request.method === "GET") {
    const [projects, plots, leads, bookings, payments] = await Promise.all([
      readSiteContentArray<PlatformProject[]>("platform.projects", () => DEFAULT_PROJECTS),
      readSiteContentArray<PlotRecord[]>("platform.plots", buildDefaultPlots),
      readSiteContentArray<LeadRecord[]>("platform.leads", () => []),
      readSiteContentArray<BookingRecord[]>("platform.bookings", () => []),
      readSiteContentArray<PaymentRecord[]>("platform.payments", () => []),
    ]);

    const verifiedCollected = payments
      .filter((p) => p.status === "verified")
      .reduce((sum, p) => sum + p.amount, 0);
    const pendingCollected = payments
      .filter((p) => p.status === "pending")
      .reduce((sum, p) => sum + p.amount, 0);

    return jsonResponse({
      ok: true,
      generatedAt: new Date().toISOString(),
      projects: projects.length,
      inventory: {
        total: plots.length,
        available: plots.filter((p) => p.status === "available").length,
        hold: plots.filter((p) => p.status === "hold").length,
        booked: plots.filter((p) => p.status === "booked").length,
        sold: plots.filter((p) => p.status === "sold").length,
      },
      leads: {
        total: leads.length,
        nonLucknowTarget: leads.filter((l) => !l.city.toLowerCase().includes("lucknow")).length,
        qualified: leads.filter((l) =>
          ["qualified", "site_visit_scheduled", "visited", "negotiation", "booked"].includes(l.stage),
        ).length,
      },
      bookings: {
        total: bookings.length,
        activeValue: bookings
          .filter((b) => b.status !== "cancelled")
          .reduce((sum, b) => sum + b.agreedPrice, 0),
      },
      collections: {
        verified: verifiedCollected,
        pending: pendingCollected,
      },
    });
  }

  // Incoming TRUVI CRM Status Webhook
  if (route === "/crm/truvi-webhook" && request.method === "POST") {
    const expectedSecret = process.env.TRUVI_CRM_WEBHOOK_SECRET;
    if (expectedSecret) {
      const provided = request.headers.get("x-truvi-signature") || request.headers.get("authorization");
      if (provided !== expectedSecret && provided !== `Bearer ${expectedSecret}`) {
        return jsonResponse({ ok: false, error: "Unauthorized webhook signature" }, 401);
      }
    }
    try {
      const body = await request.json();
      return jsonResponse({
        ok: true,
        received: true,
        event: body?.event || "lead.updated",
        timestamp: new Date().toISOString(),
      });
    } catch {
      return jsonResponse({ ok: false, error: "Invalid JSON payload" }, 400);
    }
  }

  return jsonResponse({ ok: false, error: `Unknown API route: ${url.pathname}` }, 404);
}
