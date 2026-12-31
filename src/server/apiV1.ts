import {
  buildDefaultPlots,
  DEFAULT_PROJECTS,
  type PlotRecord,
  type PlatformProject,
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
 * REST API v1 handler mounted inside src/server.ts for external CRM,
 * webhook, analytics, and multi-project mobile/partner integrations.
 */
export async function handleApiV1Request(request: Request): Promise<Response | null> {
  const url = new URL(request.url);
  if (!url.pathname.startsWith("/api/v1/")) return null;

  // Health Check
  if (url.pathname === "/api/v1/health" && request.method === "GET") {
    return jsonResponse({
      ok: true,
      service: "truston-kasmandi-platform",
      version: "1.0.0",
      truviConfigured: Boolean(process.env.TRUVI_CRM_BASE_URL && process.env.TRUVI_CRM_API_KEY),
      timestamp: new Date().toISOString(),
    });
  }

  // Public Projects Catalog
  if (url.pathname === "/api/v1/projects" && request.method === "GET") {
    const projects = await readSiteContentArray<PlatformProject[]>(
      "platform.projects",
      () => DEFAULT_PROJECTS,
    );
    return jsonResponse({ ok: true, count: projects.length, data: projects });
  }

  // Public Live Plot Inventory (Filterable by project, block, status)
  if (url.pathname === "/api/v1/plots" && request.method === "GET") {
    const project = url.searchParams.get("project");
    const status = url.searchParams.get("status");
    const block = url.searchParams.get("block");
    let plots = await readSiteContentArray<PlotRecord[]>("platform.plots", buildDefaultPlots);
    if (project) plots = plots.filter((p) => p.projectId === project);
    if (status) plots = plots.filter((p) => p.status === status);
    if (block) plots = plots.filter((p) => p.blockName.toLowerCase() === block.toLowerCase());
    return jsonResponse({ ok: true, count: plots.length, data: plots });
  }

  // REST Lead Ingestion Endpoint (for Meta Lead Ads, Google Forms, WhatsApp Bot, Landing Pages)
  if (url.pathname === "/api/v1/leads" && request.method === "POST") {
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
        message: `[REST API] Project: ${parsed.data.projectId} | Plot: ${parsed.data.interestedPlotCode || "Any"} | PhoneNorm: ${phoneNormalized} | Budget: ${parsed.data.budget} | UTM: ${parsed.data.utmSource || "-"}/${parsed.data.utmCampaign || "-"}`,
      });

      return jsonResponse({ ok: true, leadId, phoneNormalized, status: "accepted" }, 201);
    } catch (err) {
      return jsonResponse({ ok: false, error: (err as Error).message || "Invalid JSON" }, 400);
    }
  }

  // Incoming TRUVI CRM Status Webhook
  if (url.pathname === "/api/v1/crm/truvi-webhook" && request.method === "POST") {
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
      return jsonResponse({ ok: false, error: "Invalid webhook payload" }, 400);
    }
  }

  return jsonResponse({ ok: false, error: "API route not found" }, 404);
}
