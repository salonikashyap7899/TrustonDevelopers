import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2, ShieldCheck, MessageCircle } from "lucide-react";
import { submitPlatformLead } from "@/lib/platform.functions";
import { TARGET_UP_MARKETS } from "@/data/kasmandi";
import { captureUtmFromWindow, inferSourceFromUtm } from "@/lib/utm";
import { buildWhatsAppLink } from "@/lib/pricing";

interface LeadCaptureFormProps {
  projectId?: string;
  projectName?: string;
  defaultPlotCode?: string;
  defaultSource?: string;
  defaultVisitPreference?: string;
  showVisitSchedule?: boolean;
  whatsappNumber?: string;
  heading?: string;
  subtitle?: string;
  compact?: boolean;
}

const BUDGETS = ["Under ₹20L", "₹20L – ₹25L", "₹25L – ₹35L", "₹35L – ₹50L", "Above ₹50L"];
const SIZES = ["1,000 sq ft", "1,250 sq ft", "1,500 sq ft", "1,800 sq ft", "2,400 sq ft", "Commercial Plot"];
const TIMELINES = ["Immediate", "Within 30 days", "30 – 60 days", "60 – 90 days", "Exploring / Investment"];
const SLOTS = [
  "09:00 AM – 10:30 AM",
  "10:30 AM – 12:00 PM",
  "12:30 PM – 02:00 PM",
  "03:00 PM – 04:30 PM",
  "04:30 PM – 06:00 PM",
];

export function LeadCaptureForm({
  projectId = "kasmandi-kalan",
  projectName = "Kasmandi Kalan Enclave",
  defaultPlotCode = "",
  defaultSource = "website_form",
  defaultVisitPreference = "In-Person Visit",
  showVisitSchedule = false,
  whatsappNumber = "919616061166",
  heading = "Request Price Sheet & Availability",
  subtitle = "Our advisor responds within 2 hours with verified plot details & legal documents.",
  compact = false,
}: LeadCaptureFormProps) {
  const submitFn = useServerFn(submitPlatformLead);
  const [sameWhatsapp, setSameWhatsapp] = useState(true);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [result, setResult] = useState<{
    leadId: string;
    crmExternalId?: string;
    crmSyncStatus: string;
    assignedExecutive: string;
    isDuplicate: boolean;
  } | null>(null);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    whatsapp: "",
    email: "",
    city: "",
    budget: "₹20L – ₹25L",
    preferredPlotSize: "1,250 sq ft",
    purchaseTimeline: "30 – 60 days",
    siteVisitPreference: defaultVisitPreference,
    preferredVisitDate: "",
    preferredVisitSlot: SLOTS[1],
    pickupRequired: false,
    pickupAddress: "",
    interestedPlotCode: defaultPlotCode,
    message: "",
    consentAccepted: true,
    websiteUrl: "", // Honeypot
  });

  useEffect(() => {
    captureUtmFromWindow();
  }, []);

  useEffect(() => {
    if (defaultPlotCode) {
      setForm((f) => ({ ...f, interestedPlotCode: defaultPlotCode }));
    }
  }, [defaultPlotCode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setStatus("submitting");
    const utm = captureUtmFromWindow();

    try {
      const res = await submitFn({
        data: {
          projectId,
          interestedPlotCode: form.interestedPlotCode || undefined,
          name: form.name,
          phone: form.phone,
          whatsapp: sameWhatsapp ? form.phone : form.whatsapp,
          email: form.email || undefined,
          city: form.city,
          budget: form.budget,
          preferredPlotSize: form.preferredPlotSize,
          purchaseTimeline: form.purchaseTimeline,
          siteVisitPreference: form.siteVisitPreference,
          preferredVisitDate: showVisitSchedule ? form.preferredVisitDate || undefined : undefined,
          preferredVisitSlot: showVisitSchedule ? form.preferredVisitSlot : undefined,
          pickupRequired: showVisitSchedule ? form.pickupRequired : false,
          pickupAddress: showVisitSchedule && form.pickupRequired ? form.pickupAddress : undefined,
          message: form.message || undefined,
          source: inferSourceFromUtm(utm, defaultSource),
          utmSource: utm.utmSource,
          utmMedium: utm.utmMedium,
          utmCampaign: utm.utmCampaign,
          utmTerm: utm.utmTerm,
          utmContent: utm.utmContent,
          landingPage: utm.landingPage,
          referrer: utm.referrer,
          consentAccepted: form.consentAccepted,
          websiteUrl: form.websiteUrl,
        },
      });

      setResult(res);
      setStatus("success");
    } catch (err) {
      setErrorMsg((err as Error).message || "Could not submit your enquiry. Please try again.");
      setStatus("error");
    }
  };

  if (status === "success" && result) {
    return (
      <div className="bg-white rounded-3xl border border-emerald-200 shadow-lg p-8 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-emerald-50 border-2 border-emerald-500 flex items-center justify-center mx-auto text-emerald-600">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h3 className="font-serif text-3xl text-[#0d1b2e]">
          {showVisitSchedule ? "Site Visit Requested!" : "Enquiry Received!"}
        </h3>
        <p className="text-sm text-[#0d1b2e]/70 max-w-md mx-auto leading-relaxed">
          Thank you, <strong>{form.name}</strong>. Your request for <strong>{projectName}</strong> has been logged
          and assigned to <strong>{result.assignedExecutive}</strong>.
        </p>

        <div className="inline-flex flex-wrap items-center justify-center gap-2 text-[11px] bg-[#f4f7fc] border border-black/8 rounded-xl px-4 py-2.5">
          <span className="font-semibold text-[#0d1b2e]">Ref: {result.leadId}</span>
          <span className="text-[#0d1b2e]/30">|</span>
          <span className="text-emerald-700 font-semibold">
            CRM: {result.crmSyncStatus.toUpperCase()}
            {result.crmExternalId ? ` (${result.crmExternalId})` : ""}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <a
            href={buildWhatsAppLink(
              whatsappNumber,
              `Hi ${result.assignedExecutive}, my enquiry reference is ${result.leadId} for ${projectName}${form.interestedPlotCode ? ` (Plot ${form.interestedPlotCode})` : ""}. Please share the brochure & location pin.`,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 rounded-full bg-[#25D366] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 hover:brightness-105 transition"
          >
            <MessageCircle className="w-4 h-4" /> Continue on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => {
              setStatus("idle");
              setResult(null);
            }}
            className="px-6 py-3 rounded-full border border-black/15 text-xs font-bold uppercase tracking-wider text-[#0d1b2e]/70 hover:border-[#004aad]"
          >
            Submit Another
          </button>
        </div>
      </div>
    );
  }

  const inputClass =
    "w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--surface-border)] text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:border-[#004aad] transition";

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-3xl border border-black/8 shadow-lg overflow-hidden"
    >
      <div className="px-6 py-5 border-b border-black/6 bg-[#f8faff]">
        <p className="text-[10px] uppercase tracking-[0.25em] text-[#004aad] font-bold">Direct Developer Desk</p>
        <h3 className="font-serif text-2xl sm:text-3xl text-[#0d1b2e] mt-0.5">{heading}</h3>
        <p className="text-xs text-[#0d1b2e]/60 mt-1">{subtitle}</p>
      </div>

      <div className="p-6 space-y-4">
        {/* Honeypot anti-spam */}
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.websiteUrl}
          onChange={(e) => setForm((f) => ({ ...f, websiteUrl: e.target.value }))}
          className="hidden"
          aria-hidden="true"
        />

        <div className="grid sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#0d1b2e]/65 mb-1">
              Full Name *
            </label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Rajesh Kumar Singh"
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#0d1b2e]/65 mb-1">
              Phone Number *
            </label>
            <input
              required
              type="tel"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              placeholder="+91 98390-XXXXX"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3.5">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#0d1b2e]/65">
                WhatsApp Number
              </label>
              <label className="inline-flex items-center gap-1 text-[10px] text-[#004aad] font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={sameWhatsapp}
                  onChange={(e) => setSameWhatsapp(e.target.checked)}
                  className="accent-[#004aad]"
                />
                Same as phone
              </label>
            </div>
            <input
              type="tel"
              disabled={sameWhatsapp}
              value={sameWhatsapp ? form.phone : form.whatsapp}
              onChange={(e) => setForm((f) => ({ ...f, whatsapp: e.target.value }))}
              placeholder="WhatsApp number"
              className={`${inputClass} disabled:opacity-60`}
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#0d1b2e]/65 mb-1">
              City of Residence *
            </label>
            <input
              required
              list="truston-target-cities"
              value={form.city}
              onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
              placeholder="e.g. Kanpur, Unnao, Hardoi, Ayodhya"
              className={inputClass}
            />
            <datalist id="truston-target-cities">
              {TARGET_UP_MARKETS.map((city) => (
                <option key={city} value={city} />
              ))}
              <option value="Lucknow" />
            </datalist>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-3.5">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#0d1b2e]/65 mb-1">
              Budget
            </label>
            <select
              value={form.budget}
              onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))}
              className={inputClass}
            >
              {BUDGETS.map((b) => <option key={b}>{b}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#0d1b2e]/65 mb-1">
              Preferred Plot Size
            </label>
            <select
              value={form.preferredPlotSize}
              onChange={(e) => setForm((f) => ({ ...f, preferredPlotSize: e.target.value }))}
              className={inputClass}
            >
              {SIZES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#0d1b2e]/65 mb-1">
              Purchase Timeline
            </label>
            <select
              value={form.purchaseTimeline}
              onChange={(e) => setForm((f) => ({ ...f, purchaseTimeline: e.target.value }))}
              className={inputClass}
            >
              {TIMELINES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#0d1b2e]/65 mb-1">
              Site Visit Preference
            </label>
            <select
              value={form.siteVisitPreference}
              onChange={(e) => setForm((f) => ({ ...f, siteVisitPreference: e.target.value }))}
              className={inputClass}
            >
              <option>In-Person Visit</option>
              <option>Live Video Tour</option>
              <option>Callback First</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#0d1b2e]/65 mb-1">
              Preferred Plot ID (Optional)
            </label>
            <input
              value={form.interestedPlotCode}
              onChange={(e) => setForm((f) => ({ ...f, interestedPlotCode: e.target.value.toUpperCase() }))}
              placeholder="e.g. KK-A03"
              className={inputClass}
            />
          </div>
        </div>

        {showVisitSchedule && (
          <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 space-y-3">
            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#004aad] mb-1">
                  Preferred Visit Date *
                </label>
                <input
                  required
                  type="date"
                  min={new Date().toISOString().split("T")[0]}
                  value={form.preferredVisitDate}
                  onChange={(e) => setForm((f) => ({ ...f, preferredVisitDate: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#004aad] mb-1">
                  Preferred Time Slot
                </label>
                <select
                  value={form.preferredVisitSlot}
                  onChange={(e) => setForm((f) => ({ ...f, preferredVisitSlot: e.target.value }))}
                  className={inputClass}
                >
                  {SLOTS.map((sl) => <option key={sl}>{sl}</option>)}
                </select>
              </div>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#0d1b2e] cursor-pointer">
              <input
                type="checkbox"
                checked={form.pickupRequired}
                onChange={(e) => setForm((f) => ({ ...f, pickupRequired: e.target.checked }))}
                className="accent-[#004aad]"
              />
              Request complimentary site pickup (Lucknow / Dubagga / Hardoi Rd)
            </label>
            {form.pickupRequired && (
              <input
                value={form.pickupAddress}
                onChange={(e) => setForm((f) => ({ ...f, pickupAddress: e.target.value }))}
                placeholder="Enter pickup landmark or address"
                className={inputClass}
              />
            )}
          </div>
        )}

        {!compact && (
          <textarea
            rows={2}
            value={form.message}
            onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
            placeholder="Any specific requirement (e.g. corner plot, park facing, loan assistance)..."
            className={inputClass}
          />
        )}

        <label className="flex items-start gap-2.5 text-[11px] text-[#0d1b2e]/65 cursor-pointer leading-relaxed">
          <input
            required
            type="checkbox"
            checked={form.consentAccepted}
            onChange={(e) => setForm((f) => ({ ...f, consentAccepted: e.target.checked }))}
            className="mt-0.5 accent-[#004aad]"
          />
          <span>
            I authorize TrustOn Developers to contact me via Phone, SMS, WhatsApp, or Email regarding{" "}
            {projectName}. My data is protected under DPDP privacy &amp; consent standards.
          </span>
        </label>

        {errorMsg && (
          <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2">
            {errorMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={status === "submitting"}
          className="w-full py-3.5 rounded-xl bg-[#004aad] text-white text-xs font-bold uppercase tracking-[0.18em] hover:bg-[#003a8c] transition disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {status === "submitting" ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Submitting &amp; Syncing to CRM…
            </>
          ) : showVisitSchedule ? (
            "Confirm Site Visit Request"
          ) : (
            "Get Price Sheet & Availability"
          )}
        </button>

        <p className="text-[10px] text-center text-[#0d1b2e]/45 flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          Protected submission · Auto-synced with TRUVI CRM · Zero spam
        </p>
      </div>
    </form>
  );
}
