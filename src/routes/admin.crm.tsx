import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  LayoutDashboard,
  Users,
  Kanban,
  Grid3X3,
  UserCheck,
  PhoneCall,
  CalendarCheck,
  FileSignature,
  IndianRupee,
  Megaphone,
  BarChart3,
  ShieldCheck,
  RefreshCw,
  Plus,
  Download,
  ExternalLink,
  MessageCircle,
  Phone,
  Search,
  CheckCircle2,
  X,
  Building2,
  Bell,
  Activity,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import {
  LEAD_STAGES,
  type BookingRecord,
  type CampaignRecord,
  type LeadRecord,
  type LeadStage,
  type PaymentRecord,
  type PlatformProject,
  type PlotRecord,
  type PlotStatus,
  type SiteVisitRecord,
  type StaffMember,
  type StaffRole,
} from "@/data/kasmandi";
import {
  bulkUpdatePlotRates,
  createBooking,
  getAdminWorkspaceData,
  retryTruviSync,
  saveCampaign,
  savePayment,
  saveProject,
  saveSiteVisit,
  saveStaffMember,
  updateLead,
  upsertPlot,
} from "@/lib/platform.functions";
import { buildWhatsAppLink, formatINR } from "@/lib/pricing";
import { ROLE_PERMISSIONS } from "@/lib/security";
import {
  InventoryPieChart,
  PipelineBarChart,
  SourcePerformanceChart,
} from "@/components/admin/CrmCharts";

export const Route = createFileRoute("/admin/crm")({
  head: () => ({
    meta: [
      { title: "CRM & Operations Command Center · TrustOn Admin" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AdminCrmPage,
});

type TabId =
  | "overview"
  | "leads"
  | "pipeline"
  | "inventory"
  | "executives"
  | "telecallers"
  | "visits"
  | "bookings"
  | "payments"
  | "campaigns"
  | "reports"
  | "governance";

const NAV_ITEMS: { id: TabId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "leads", label: "Lead Management", icon: Users },
  { id: "pipeline", label: "Sales Pipeline", icon: Kanban },
  { id: "inventory", label: "Plot Inventory", icon: Grid3X3 },
  { id: "executives", label: "Sales Executives", icon: UserCheck },
  { id: "telecallers", label: "Telecallers", icon: PhoneCall },
  { id: "visits", label: "Site Visits", icon: CalendarCheck },
  { id: "bookings", label: "Bookings", icon: FileSignature },
  { id: "payments", label: "Payments", icon: IndianRupee },
  { id: "campaigns", label: "Campaigns", icon: Megaphone },
  { id: "reports", label: "Reports", icon: BarChart3 },
  { id: "governance", label: "CRM · RBAC · Audit", icon: ShieldCheck },
];

type WorkspaceState = Awaited<ReturnType<typeof getAdminWorkspaceData>>;

function exportTableCsv(filename: string, headers: string[], rows: (string | number | undefined)[][]) {
  const csv = [headers, ...rows]
    .map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function AdminCrmPage() {
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();

  const fetchWorkspace = useServerFn(getAdminWorkspaceData);
  const fnUpdateLead = useServerFn(updateLead);
  const fnRetryTruvi = useServerFn(retryTruviSync);
  const fnUpsertPlot = useServerFn(upsertPlot);
  const fnBulkRate = useServerFn(bulkUpdatePlotRates);
  const fnSaveStaff = useServerFn(saveStaffMember);
  const fnSaveVisit = useServerFn(saveSiteVisit);
  const fnCreateBooking = useServerFn(createBooking);
  const fnSavePayment = useServerFn(savePayment);
  const fnSaveCampaign = useServerFn(saveCampaign);
  const fnSaveProject = useServerFn(saveProject);

  const [tab, setTab] = useState<TabId>("overview");
  const [data, setData] = useState<WorkspaceState | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState("kasmandi-kalan");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Filters & interactive modals
  const [leadSearch, setLeadSearch] = useState("");
  const [leadStageFilter, setLeadStageFilter] = useState<"ALL" | LeadStage>("ALL");
  const [leadCityFilter, setLeadCityFilter] = useState<"ALL" | "non_lucknow" | "lucknow">("ALL");
  const [selectedLead, setSelectedLead] = useState<LeadRecord | null>(null);
  const [leadNote, setLeadNote] = useState("");
  const [editingPlot, setEditingPlot] = useState<PlotRecord | null>(null);
  const [bulkBlock, setBulkBlock] = useState("ALL");
  const [bulkDelta, setBulkDelta] = useState(50);
  const [reportWindow, setReportWindow] = useState<"daily" | "monthly">("monthly");
  const [showAddStaff, setShowAddStaff] = useState<StaffRole | null>(null);
  const [newStaff, setNewStaff] = useState({ fullName: "", email: "", phone: "", leadCapacity: 40 });
  const [showNewBooking, setShowNewBooking] = useState(false);
  const [newBooking, setNewBooking] = useState({
    plotCode: "",
    customerName: "",
    customerPhone: "",
    agreedPrice: 1500000,
    bookingAmount: 100000,
    paymentPlan: "Standard 60-Day Plan",
  });
  const [showNewPayment, setShowNewPayment] = useState(false);
  const [newPayment, setNewPayment] = useState({
    bookingId: "",
    amount: 100000,
    paymentMode: "upi" as PaymentRecord["paymentMode"],
    referenceNo: "",
    milestone: "Booking Token",
  });
  const [showNewCampaign, setShowNewCampaign] = useState(false);
  const [newCampaign, setNewCampaign] = useState({
    name: "",
    platform: "meta" as CampaignRecord["platform"],
    utmCampaign: "",
    budgetSpent: 25000,
  });
  const [showNewProject, setShowNewProject] = useState(false);
  const [newProject, setNewProject] = useState({
    name: "",
    slug: "",
    code: "",
    locationLabel: "Lucknow, Uttar Pradesh",
    baseRateSqft: 1500,
  });

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
  };

  const loadData = async () => {
    setBusy(true);
    try {
      const res = await fetchWorkspace();
      setData(res);
    } catch (err) {
      notify(`Load error: ${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (!loading && !user) {
      navigate({ to: "/admin/login" });
      return;
    }
    if (!loading && user && isAdmin) {
      loadData();
    }
  }, [loading, user, isAdmin, navigate]);

  const projectPlots = useMemo(
    () => (data?.plots ?? []).filter((p) => p.projectId === selectedProjectId),
    [data, selectedProjectId],
  );
  const projectLeads = useMemo(
    () => (data?.leads ?? []).filter((l) => l.projectId === selectedProjectId),
    [data, selectedProjectId],
  );
  const filteredLeads = useMemo(() => {
    return projectLeads.filter((l) => {
      if (leadStageFilter !== "ALL" && l.stage !== leadStageFilter) return false;
      const isLucknow = l.city.trim().toLowerCase().includes("lucknow");
      if (leadCityFilter === "non_lucknow" && isLucknow) return false;
      if (leadCityFilter === "lucknow" && !isLucknow) return false;
      if (!leadSearch.trim()) return true;
      const q = leadSearch.toLowerCase();
      return (
        l.name.toLowerCase().includes(q) ||
        l.phone.includes(q) ||
        (l.interestedPlotCode || "").toLowerCase().includes(q) ||
        (l.utmCampaign || "").toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q)
      );
    });
  }, [projectLeads, leadStageFilter, leadCityFilter, leadSearch]);

  const staffName = (id?: string) => data?.staff.find((s) => s.id === id)?.fullName || "Unassigned";

  const kpis = useMemo(() => {
    const payments = data?.payments ?? [];
    const bookings = data?.bookings ?? [];
    const verifiedCollected = payments
      .filter((p) => p.status === "verified")
      .reduce((acc, p) => acc + p.amount, 0);
    const pendingCollected = payments
      .filter((p) => p.status === "pending")
      .reduce((acc, p) => acc + p.amount, 0);
    const bookingValue = bookings
      .filter((b) => b.status !== "cancelled")
      .reduce((acc, b) => acc + b.agreedPrice, 0);
    const syncedCount = projectLeads.filter((l) => l.crmSyncStatus === "synced").length;
    const syncRate = projectLeads.length ? Math.round((syncedCount / projectLeads.length) * 100) : 100;

    const totalPlotsCount = projectPlots.length || 1;
    const holdPlots = projectPlots.filter((p) => p.status === "hold").length;
    const bookedOnlyPlots = projectPlots.filter((p) => p.status === "booked").length;
    const soldOnlyPlots = projectPlots.filter((p) => p.status === "sold").length;
    const availableCount = projectPlots.filter((p) => p.status === "available").length;

    return {
      totalLeads: projectLeads.length,
      newLeads: projectLeads.filter((l) => l.stage === "new").length,
      qualified: projectLeads.filter((l) =>
        ["qualified", "site_visit_scheduled", "visited", "negotiation", "booked"].includes(l.stage),
      ).length,
      visitsScheduled: (data?.visits ?? []).filter((v) => v.status === "scheduled").length,
      availablePlots: availableCount,
      holdPlots,
      bookedPlots: bookedOnlyPlots + soldOnlyPlots,
      availableRatePct: Math.round((availableCount / totalPlotsCount) * 100),
      reservedRatePct: Math.round(((holdPlots + bookedOnlyPlots) / totalPlotsCount) * 100),
      soldRatePct: Math.round((soldOnlyPlots / totalPlotsCount) * 100),
      failedSyncs: (data?.leads ?? []).filter((l) => l.crmSyncStatus === "failed").length,
      verifiedCollected,
      pendingCollected,
      bookingValue,
      syncRate,
    };
  }, [data, projectLeads, projectPlots]);

  if (loading || (!isAdmin && user)) {
    return (
      <div className="min-h-screen bg-[#04090f] text-white flex items-center justify-center text-sm">
        Checking admin session…
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#04090f] text-white flex items-center justify-center gap-3 text-sm">
        <RefreshCw className="w-4 h-4 animate-spin text-[#00BFFF]" /> Loading CRM Command Center…
      </div>
    );
  }

  const executives = data.staff.filter((s) => s.role === "sales_executive" || s.role === "sales_manager");
  const telecallers = data.staff.filter((s) => s.role === "telecaller");

  const cardCls = "bg-white/[0.04] border border-white/10 rounded-2xl p-5";
  const inputCls =
    "bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-[#00BFFF]";

  return (
    <div data-admin-panel className="min-h-screen bg-[#04090f] text-white flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#060d18] border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col shrink-0">
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#00BFFF] font-bold">TrustOn OS</p>
            <h1 className="font-serif text-xl text-white">Real Estate CRM</h1>
          </div>
          <span
            className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
              data.truviConfigured
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
            }`}
          >
            {data.truviConfigured ? "TRUVI Live" : "TRUVI Sandbox"}
          </span>
        </div>

        {/* Multi-Project Switcher */}
        <div className="p-3 border-b border-white/10">
          <label className="text-[9px] uppercase tracking-wider text-white/40 font-semibold block mb-1">
            Active Project
          </label>
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-2 text-xs text-white"
          >
            {data.projects.map((p) => (
              <option key={p.id} value={p.id} className="bg-[#0b1422]">
                {p.name} ({p.code})
              </option>
            ))}
          </select>
        </div>

        <nav className="flex-1 overflow-x-auto lg:overflow-y-auto flex lg:flex-col gap-1 p-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition ${
                  active
                    ? "bg-[#00BFFF]/15 text-[#00BFFF] border border-[#00BFFF]/30"
                    : "text-white/65 hover:bg-white/5 hover:text-white border border-transparent"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 flex flex-col gap-2 text-[11px]">
          <Link
            to="/admin"
            className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/75 flex items-center justify-between transition"
          >
            <span>CMS Content Editor</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <a
            href="/kasmandi-kalan"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-2 rounded-lg bg-[#004aad]/30 hover:bg-[#004aad]/50 text-[#00BFFF] flex items-center justify-between transition"
          >
            <span>View Live Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6 overflow-x-hidden">
        {/* Topbar */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] text-white/40 font-semibold">
              {data.projects.find((p) => p.id === selectedProjectId)?.locationLabel}
            </p>
            <h2 className="font-serif text-3xl text-white">
              {NAV_ITEMS.find((n) => n.id === tab)?.label}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={loadData}
              disabled={busy}
              className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-medium hover:bg-white/10 flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${busy ? "animate-spin" : ""}`} /> Sync Data
            </button>
          </div>
        </header>

        {toast && (
          <div className="fixed bottom-5 right-5 z-[9999] bg-emerald-600 text-white px-4 py-2.5 rounded-xl shadow-2xl text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> {toast}
          </div>
        )}

        {/* 1. OVERVIEW */}
        {tab === "overview" && (
          <div className="space-y-6">
            {/* Inventory Status Rate Cards (propflowapp.io style from brief) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-5">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-emerald-300 font-bold">Available Rate</p>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                </div>
                <p className="font-serif text-4xl text-white mt-2">{kpis.availableRatePct}%</p>
                <div className="w-full h-1.5 rounded-full bg-white/10 mt-3 overflow-hidden">
                  <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${kpis.availableRatePct}%` }} />
                </div>
                <p className="text-[11px] text-emerald-200/80 mt-2">{kpis.availablePlots} plots ready for enquiry</p>
              </div>

              <div className="rounded-2xl bg-yellow-500/10 border border-yellow-500/30 p-5">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-yellow-300 font-bold">Hold / Booked Rate</p>
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                </div>
                <p className="font-serif text-4xl text-white mt-2">{kpis.reservedRatePct}%</p>
                <div className="w-full h-1.5 rounded-full bg-white/10 mt-3 overflow-hidden">
                  <div className="h-full bg-yellow-400 rounded-full" style={{ width: `${kpis.reservedRatePct}%` }} />
                </div>
                <p className="text-[11px] text-yellow-200/80 mt-2">{kpis.holdPlots} on hold · {kpis.bookedPlots} booked/sold total</p>
              </div>

              <div className="rounded-2xl bg-rose-500/10 border border-rose-500/30 p-5">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-rose-300 font-bold">Sold Rate</p>
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                </div>
                <p className="font-serif text-4xl text-white mt-2">{kpis.soldRatePct}%</p>
                <div className="w-full h-1.5 rounded-full bg-white/10 mt-3 overflow-hidden">
                  <div className="h-full bg-rose-400 rounded-full" style={{ width: `${kpis.soldRatePct}%` }} />
                </div>
                <p className="text-[11px] text-rose-200/80 mt-2">Verified collections: {formatINR(kpis.verifiedCollected, true)}</p>
              </div>
            </div>

            {/* Core KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Total Leads", val: kpis.totalLeads, sub: `${kpis.qualified} qualified` },
                { label: "Upcoming Site Visits", val: kpis.visitsScheduled, sub: `${kpis.newLeads} new leads awaiting call` },
                { label: "Verified Collections", val: formatINR(kpis.verifiedCollected, true), sub: `${formatINR(kpis.pendingCollected, true)} pending` },
                { label: "TRUVI CRM Sync Rate", val: `${kpis.syncRate}%`, sub: kpis.failedSyncs > 0 ? `${kpis.failedSyncs} failed sync alerts` : "All synced cleanly" },
              ].map((m) => (
                <div key={m.label} className={cardCls}>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-white/45 font-semibold">{m.label}</p>
                  <p className="font-serif text-3xl text-white mt-1">{m.val}</p>
                  <p className="text-[11px] text-[#00BFFF] mt-1">{m.sub}</p>
                </div>
              ))}
            </div>

            {/* Charts + 8-Step Sales Pipeline Workflow */}
            <div className="grid lg:grid-cols-3 gap-5">
              <div className={`${cardCls} lg:col-span-2`}>
                <h3 className="text-xs font-bold uppercase tracking-wider text-white/70 mb-3">Sales Pipeline Funnel</h3>
                <PipelineBarChart leads={projectLeads} />
              </div>
              <div className={cardCls}>
                <h3 className="text-xs font-bold uppercase tracking-wider text-white/70 mb-3">Plot Inventory Status</h3>
                <InventoryPieChart plots={projectPlots} />
              </div>
            </div>

            {/* 8-Step Lead-to-Sale Workflow Timeline */}
            <div className={cardCls}>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white/80">
                    Sales Pipeline — Lead-to-Sale Workflow
                  </h3>
                  <p className="text-[11px] text-white/45 mt-0.5">
                    30–90 day collection model · Live count per stage
                  </p>
                </div>
                <button
                  onClick={() => setTab("pipeline")}
                  className="text-[11px] font-semibold text-[#00BFFF] hover:underline"
                >
                  Open Kanban Board →
                </button>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { step: 1, title: "New Lead", desc: "Website / Meta / Google / WhatsApp", count: projectLeads.filter((l) => l.stage === "new").length, color: "border-sky-500/40 bg-sky-500/10 text-sky-300" },
                  { step: 2, title: "Telecalling", desc: "Contact & qualification", count: projectLeads.filter((l) => l.stage === "contacted").length, color: "border-blue-500/40 bg-blue-500/10 text-blue-300" },
                  { step: 3, title: "Qualified Lead", desc: "Budget, city & intent verified", count: projectLeads.filter((l) => l.stage === "qualified").length, color: "border-indigo-500/40 bg-indigo-500/10 text-indigo-300" },
                  { step: 4, title: "Site Visit Scheduled", desc: "Date, time & assigned exec", count: projectLeads.filter((l) => l.stage === "site_visit_scheduled").length, color: "border-yellow-500/40 bg-yellow-500/10 text-yellow-300" },
                  { step: 5, title: "Site Visit Completed", desc: "Attendance & feedback", count: projectLeads.filter((l) => l.stage === "visited").length, color: "border-orange-500/40 bg-orange-500/10 text-orange-300" },
                  { step: 6, title: "Negotiation", desc: "Plot selection & quotation", count: projectLeads.filter((l) => l.stage === "negotiation").length, color: "border-purple-500/40 bg-purple-500/10 text-purple-300" },
                  { step: 7, title: "Booking", desc: "Documentation & token status", count: projectLeads.filter((l) => l.stage === "booked").length, color: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300" },
                  { step: 8, title: "Collection (30–90d)", desc: "Payment follow-up & balance", count: (data?.payments ?? []).filter((p) => p.status === "pending").length, color: "border-teal-500/40 bg-teal-500/10 text-teal-300" },
                ].map((s) => (
                  <div key={s.step} className="rounded-xl bg-white/[0.03] border border-white/10 p-3.5 flex flex-col justify-between gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${s.color}`}>
                        0{s.step}
                      </span>
                      <span className="font-serif text-xl text-white leading-none">{s.count}</span>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">{s.title}</p>
                      <p className="text-[10px] text-white/50 mt-0.5">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sources + System Alerts + Recent Activity */}
            <div className="grid lg:grid-cols-3 gap-5">
              <div className={cardCls}>
                <h3 className="text-xs font-bold uppercase tracking-wider text-white/70 mb-3">Lead Acquisition Sources</h3>
                <SourcePerformanceChart leads={projectLeads} />
              </div>

              <div className={cardCls}>
                <h3 className="text-xs font-bold uppercase tracking-wider text-white/70 mb-3 flex items-center gap-1.5">
                  <Bell className="w-3.5 h-3.5 text-yellow-400" /> System Alerts
                </h3>
                <div className="space-y-2.5">
                  <div className="rounded-xl bg-sky-500/10 border border-sky-500/25 p-3 text-xs">
                    <p className="font-bold text-sky-300">{kpis.newLeads} New Lead(s) Waiting</p>
                    <p className="text-white/65 mt-0.5">Assign telecaller for immediate city &amp; budget qualification.</p>
                  </div>
                  <div className="rounded-xl bg-yellow-500/10 border border-yellow-500/25 p-3 text-xs">
                    <p className="font-bold text-yellow-300">{kpis.holdPlots} Plot(s) On Hold</p>
                    <p className="text-white/65 mt-0.5">Review expiring plot holds and confirm booking documentation.</p>
                  </div>
                  <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-3 text-xs">
                    <p className="font-bold text-emerald-300">
                      {kpis.failedSyncs > 0 ? `${kpis.failedSyncs} Failed TRUVI Sync(s)` : "TRUVI CRM Healthy"}
                    </p>
                    <p className="text-white/65 mt-0.5">
                      {kpis.failedSyncs > 0
                        ? "Open CRM · RBAC · Audit tab to retry failed sync logs."
                        : `Current sync rate is ${kpis.syncRate}% across active leads.`}
                    </p>
                  </div>
                </div>
              </div>

              <div className={cardCls}>
                <h3 className="text-xs font-bold uppercase tracking-wider text-white/70 mb-3 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-[#00BFFF]" /> Recent Activity
                </h3>
                <div className="space-y-2.5 max-h-[240px] overflow-y-auto">
                  {data.auditLogs.slice(0, 6).map((log) => (
                    <div key={log.id} className="rounded-xl bg-white/[0.03] border border-white/8 p-3 text-xs">
                      <div className="flex justify-between gap-2">
                        <span className="font-bold text-[#00BFFF]">{log.action}</span>
                        <span className="text-white/40 text-[10px]">{new Date(log.createdAt).toLocaleDateString("en-IN")}</span>
                      </div>
                      <p className="text-white/75 mt-1">{log.summary}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. LEAD MANAGEMENT */}
        {tab === "leads" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-white/40" />
                  <input
                    value={leadSearch}
                    onChange={(e) => setLeadSearch(e.target.value)}
                    placeholder="Search name, phone, plot, UTM..."
                    className={`${inputCls} pl-8 w-64`}
                  />
                </div>
                <select
                  value={leadStageFilter}
                  onChange={(e) => setLeadStageFilter(e.target.value as "ALL" | LeadStage)}
                  className={inputCls}
                >
                  <option value="ALL" className="bg-[#0b1422]">All Stages</option>
                  {LEAD_STAGES.map((s) => (
                    <option key={s.id} value={s.id} className="bg-[#0b1422]">{s.label}</option>
                  ))}
                </select>
                <select
                  value={leadCityFilter}
                  onChange={(e) => setLeadCityFilter(e.target.value as "ALL" | "non_lucknow" | "lucknow")}
                  className={inputCls}
                >
                  <option value="ALL" className="bg-[#0b1422]">All Cities</option>
                  <option value="non_lucknow" className="bg-[#0b1422]">Non-Lucknow (Target UP)</option>
                  <option value="lucknow" className="bg-[#0b1422]">Lucknow Only</option>
                </select>
              </div>
              <button
                onClick={() =>
                  exportTableCsv(
                    "kasmandi-leads.csv",
                    ["ID", "Name", "Phone", "City", "Budget", "Plot", "Source", "Campaign", "Stage", "TRUVI Status", "Duplicate"],
                    filteredLeads.map((l) => [
                      l.id, l.name, l.phone, l.city, l.budget, l.interestedPlotCode,
                      l.utmSource || l.source, l.utmCampaign, l.stage, l.crmSyncStatus, l.isDuplicate ? "YES" : "NO",
                    ]),
                  )
                }
                className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold flex items-center gap-1.5 hover:bg-white/10"
              >
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
            </div>

            <div className={`${cardCls} p-0 overflow-hidden`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/[0.04] border-b border-white/10 text-[10px] uppercase tracking-wider text-white/50">
                    <tr>
                      <th className="px-4 py-3">Lead</th>
                      <th className="px-4 py-3">Requirement</th>
                      <th className="px-4 py-3">Attribution</th>
                      <th className="px-4 py-3">Assigned</th>
                      <th className="px-4 py-3">Stage</th>
                      <th className="px-4 py-3">TRUVI CRM</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/6">
                    {filteredLeads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-white/[0.03]">
                        <td className="px-4 py-3">
                          <div className="font-semibold text-white flex items-center gap-2">
                            {lead.name}
                            {lead.isDuplicate && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[9px] font-bold">DUP</span>
                            )}
                          </div>
                          <div className="text-white/50 text-[11px] flex items-center gap-1.5">
                            {lead.phone} · {lead.city}
                            {!lead.city.trim().toLowerCase().includes("lucknow") && (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold">
                                UP TARGET
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-white/75">
                          <div>{lead.preferredPlotSize} · {lead.budget}</div>
                          {lead.interestedPlotCode && (
                            <div className="text-[#00BFFF] text-[11px] font-semibold">Plot {lead.interestedPlotCode}</div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-white/70">
                          <div>{lead.utmSource || lead.source}</div>
                          <div className="text-[10px] text-white/40">{lead.utmCampaign || "direct"}</div>
                        </td>
                        <td className="px-4 py-3 text-white/75">
                          <div>{staffName(lead.assignedExecutiveId)}</div>
                          <div className="text-[10px] text-white/40">TC: {staffName(lead.assignedTelecallerId)}</div>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={lead.stage}
                            onChange={async (e) => {
                              const updated = await fnUpdateLead({
                                data: { leadId: lead.id, stage: e.target.value as LeadStage, actorName: user?.email || "Admin" },
                              });
                              setData((d) =>
                                d ? { ...d, leads: d.leads.map((l) => (l.id === lead.id ? updated : l)) } : d,
                              );
                              notify(`Updated ${lead.name} → ${e.target.value}`);
                            }}
                            className="bg-white/5 border border-white/15 rounded-lg px-2 py-1 text-[11px] text-white"
                          >
                            {LEAD_STAGES.map((st) => (
                              <option key={st.id} value={st.id} className="bg-[#0b1422]">{st.label}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              lead.crmSyncStatus === "synced"
                                ? "bg-emerald-500/20 text-emerald-300"
                                : lead.crmSyncStatus === "duplicate"
                                  ? "bg-amber-500/20 text-amber-300"
                                  : "bg-rose-500/20 text-rose-300"
                            }`}
                          >
                            {lead.crmSyncStatus}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <a
                              href={buildWhatsAppLink(lead.whatsapp || lead.phone, `Hello ${lead.name}, regarding your enquiry for Kasmandi Kalan Enclave.`)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-lg bg-[#25D366]/20 text-[#25D366] hover:bg-[#25D366]/30"
                              title="WhatsApp"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                            </a>
                            <button
                              onClick={() => setSelectedLead(lead)}
                              className="px-2.5 py-1 rounded-lg bg-[#00BFFF]/15 text-[#00BFFF] text-[11px] font-semibold hover:bg-[#00BFFF]/25"
                            >
                              Manage
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 3. SALES PIPELINE (KANBAN) */}
        {tab === "pipeline" && (
          <div className="flex gap-4 overflow-x-auto pb-4">
            {LEAD_STAGES.map((stage) => {
              const items = projectLeads.filter((l) => l.stage === stage.id);
              return (
                <div key={stage.id} className="w-64 shrink-0 bg-white/[0.03] border border-white/10 rounded-2xl p-3 space-y-2.5">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-bold flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ background: stage.color }} />
                      {stage.label}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10">{items.length}</span>
                  </div>
                  <div className="space-y-2 max-h-[65vh] overflow-y-auto">
                    {items.map((l) => (
                      <div key={l.id} className="bg-[#0b1422] border border-white/10 rounded-xl p-3 space-y-2 text-xs">
                        <div className="font-semibold text-white">{l.name}</div>
                        <div className="text-[11px] text-white/50">{l.phone} · {l.budget}</div>
                        {l.interestedPlotCode && (
                          <div className="text-[10px] text-[#00BFFF] font-bold">Plot {l.interestedPlotCode}</div>
                        )}
                        <div className="flex justify-between items-center pt-1 border-t border-white/5">
                          <span className="text-[10px] text-white/40">{staffName(l.assignedExecutiveId).split(" ")[0]}</span>
                          <button
                            onClick={() => setSelectedLead(l)}
                            className="text-[10px] text-[#00BFFF] font-semibold hover:underline"
                          >
                            Open →
                          </button>
                        </div>
                      </div>
                    ))}
                    {items.length === 0 && (
                      <p className="text-[11px] text-white/30 text-center py-6">No leads</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 4. INVENTORY MANAGEMENT */}
        {tab === "inventory" && (
          <div className="space-y-4">
            <div className={`${cardCls} flex flex-wrap items-center justify-between gap-4`}>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-white/60 font-semibold">Bulk Rate Adjustment:</span>
                <select value={bulkBlock} onChange={(e) => setBulkBlock(e.target.value)} className={inputCls}>
                  <option value="ALL" className="bg-[#0b1422]">All Blocks</option>
                  {Array.from(new Set(projectPlots.map((p) => p.blockName))).map((b) => (
                    <option key={b} value={b} className="bg-[#0b1422]">{b}</option>
                  ))}
                </select>
                <input
                  type="number"
                  value={bulkDelta}
                  onChange={(e) => setBulkDelta(Number(e.target.value))}
                  className={`${inputCls} w-24`}
                />
                <span className="text-white/50">₹/sqft</span>
                <button
                  onClick={async () => {
                    const res = await fnBulkRate({
                      data: { projectId: selectedProjectId, blockName: bulkBlock, deltaPerSqft: bulkDelta, actorEmail: user?.email },
                    });
                    setData((d) => (d ? { ...d, plots: res.plots } : d));
                    notify(`Updated ${res.updatedCount} plots live!`);
                  }}
                  className="px-3.5 py-2 rounded-lg bg-[#00BFFF] text-[#04090f] font-bold hover:brightness-110"
                >
                  Apply Live
                </button>
              </div>
              <button
                onClick={() =>
                  setEditingPlot({
                    id: "",
                    projectId: selectedProjectId,
                    plotCode: "KK-NEW",
                    blockName: "Block A",
                    phase: "Phase I",
                    category: "residential",
                    sizeSqft: 1200,
                    dimensions: "30 × 40 ft",
                    facing: "East",
                    roadWidthFt: 30,
                    ratePerSqft: 1300,
                    plcPercent: 0,
                    devCharges: 60000,
                    totalPrice: 1620000,
                    status: "available",
                    mapX: 90,
                    mapY: 110,
                    mapW: 78,
                    mapH: 54,
                    updatedAt: new Date().toISOString(),
                  })
                }
                className="px-3.5 py-2 rounded-xl bg-[#004aad] text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> Add Plot
              </button>
            </div>

            <div className={`${cardCls} p-0 overflow-hidden`}>
              <div className="overflow-x-auto max-h-[65vh]">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-[#0b1422] border-b border-white/10 text-[10px] uppercase tracking-wider text-white/50">
                    <tr>
                      <th className="px-4 py-3">Plot ID</th>
                      <th className="px-4 py-3">Block / Phase</th>
                      <th className="px-4 py-3">Size / Dim</th>
                      <th className="px-4 py-3">Rate / sqft</th>
                      <th className="px-4 py-3">PLC %</th>
                      <th className="px-4 py-3">Est. Total</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Edit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/6">
                    {projectPlots.map((p) => (
                      <tr key={p.id} className="hover:bg-white/[0.03]">
                        <td className="px-4 py-2.5 font-bold text-[#00BFFF]">{p.plotCode}</td>
                        <td className="px-4 py-2.5 text-white/75">{p.blockName} · {p.phase}</td>
                        <td className="px-4 py-2.5">{p.sizeSqft} sqft · {p.dimensions}</td>
                        <td className="px-4 py-2.5">₹{p.ratePerSqft.toLocaleString("en-IN")}</td>
                        <td className="px-4 py-2.5">{p.plcPercent}%</td>
                        <td className="px-4 py-2.5 font-bold">{formatINR(p.totalPrice)}</td>
                        <td className="px-4 py-2.5">
                          <select
                            value={p.status}
                            onChange={async (e) => {
                              const saved = await fnUpsertPlot({
                                data: { plot: { ...p, status: e.target.value as PlotStatus }, actorEmail: user?.email },
                              });
                              setData((d) =>
                                d ? { ...d, plots: d.plots.map((x) => (x.id === saved.id ? saved : x)) } : d,
                              );
                              notify(`${saved.plotCode} status → ${saved.status.toUpperCase()}`);
                            }}
                            className="bg-white/5 border border-white/15 rounded-lg px-2 py-1 text-[11px] uppercase"
                          >
                            <option value="available" className="bg-[#0b1422]">Available</option>
                            <option value="hold" className="bg-[#0b1422]">Hold</option>
                            <option value="booked" className="bg-[#0b1422]">Booked</option>
                            <option value="sold" className="bg-[#0b1422]">Sold</option>
                          </select>
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          <button
                            onClick={() => setEditingPlot(p)}
                            className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-[#00BFFF]/25 text-xs"
                          >
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 5. SALES EXECUTIVES */}
        {tab === "executives" && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                onClick={() => setShowAddStaff("sales_executive")}
                className="px-4 py-2 rounded-xl bg-[#00BFFF] text-[#04090f] text-xs font-bold flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Add Sales Executive
              </button>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {executives.map((exec) => {
                const assigned = data.leads.filter((l) => l.assignedExecutiveId === exec.id);
                const booked = data.bookings.filter((b) => b.executiveId === exec.id && b.status !== "cancelled");
                return (
                  <div key={exec.id} className={cardCls}>
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-serif text-xl text-white">{exec.fullName}</h3>
                        <p className="text-[11px] text-[#00BFFF] capitalize">{exec.role.replace("_", " ")}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${exec.active ? "bg-emerald-500/20 text-emerald-300" : "bg-white/10 text-white/40"}`}>
                        {exec.active ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <p className="text-xs text-white/55 mt-2">{exec.email} · {exec.phone}</p>
                    <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-white/10 text-center">
                      <div>
                        <p className="text-lg font-bold text-white">{assigned.length}</p>
                        <p className="text-[10px] text-white/45">Leads</p>
                      </div>
                      <div>
                        <p className="text-lg font-bold text-[#00BFFF]">{booked.length}</p>
                        <p className="text-[10px] text-white/45">Bookings</p>
                      </div>
                      <div>
                        <p className="text-lg font-bold text-emerald-300">{exec.leadCapacity}</p>
                        <p className="text-[10px] text-white/45">Capacity</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 6. TELECALLERS */}
        {tab === "telecallers" && (
          <div className="space-y-5">
            <div className="flex justify-end">
              <button
                onClick={() => setShowAddStaff("telecaller")}
                className="px-4 py-2 rounded-xl bg-[#00BFFF] text-[#04090f] text-xs font-bold flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Add Telecaller
              </button>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              {telecallers.map((tc) => {
                const queue = data.leads.filter((l) => l.assignedTelecallerId === tc.id);
                return (
                  <div key={tc.id} className={cardCls}>
                    <h3 className="font-serif text-xl">{tc.fullName}</h3>
                    <p className="text-xs text-white/55 mt-1">{tc.phone}</p>
                    <div className="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-white/10">
                      <div>
                        <p className="text-2xl font-bold text-[#00BFFF]">{tc.callsToday ?? 0}</p>
                        <p className="text-[10px] text-white/45">Calls Today</p>
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-white">{queue.length}</p>
                        <p className="text-[10px] text-white/45">Assigned Queue</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className={cardCls}>
              <h3 className="text-xs font-bold uppercase tracking-wider text-white/70 mb-3">Active Follow-Up Call Queue</h3>
              <div className="space-y-2">
                {projectLeads
                  .filter((l) => l.stage === "new" || l.stage === "contacted" || l.stage === "qualified")
                  .map((l) => (
                    <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/[0.03] border border-white/8 px-4 py-2.5 text-xs">
                      <div>
                        <span className="font-semibold text-white">{l.name}</span>
                        <span className="text-white/50 ml-2">{l.phone} · {l.preferredPlotSize} · TC: {staffName(l.assignedTelecallerId)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <a href={`tel:${l.phone}`} className="px-2.5 py-1 rounded-lg bg-[#004aad]/50 text-white inline-flex items-center gap-1">
                          <Phone className="w-3 h-3" /> Call
                        </a>
                        <a href={buildWhatsAppLink(l.whatsapp || l.phone, `Hello ${l.name}, following up on your Kasmandi Kalan enquiry.`)} target="_blank" rel="noopener noreferrer" className="px-2.5 py-1 rounded-lg bg-[#25D366]/20 text-[#25D366]">
                          WhatsApp
                        </a>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* 7. SITE VISITS */}
        {tab === "visits" && (
          <div className={`${cardCls} p-0 overflow-hidden`}>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-white/[0.04] border-b border-white/10 text-[10px] uppercase tracking-wider text-white/50">
                  <tr>
                    <th className="px-4 py-3">Visitor</th>
                    <th className="px-4 py-3">Date &amp; Slot</th>
                    <th className="px-4 py-3">Plot / Mode</th>
                    <th className="px-4 py-3">Pickup</th>
                    <th className="px-4 py-3">Executive</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/6">
                  {data.visits.map((v) => (
                    <tr key={v.id}>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-white">{v.visitorName}</div>
                        <div className="text-[11px] text-white/50">{v.visitorPhone}</div>
                      </td>
                      <td className="px-4 py-3">{v.scheduledDate} · {v.scheduledSlot}</td>
                      <td className="px-4 py-3">{v.preferredPlotCode || "General"} · {v.mode === "video_tour" ? "Video Tour" : "In-Person"}</td>
                      <td className="px-4 py-3 text-white/65">{v.pickupRequired ? v.pickupAddress || "Yes" : "Self"}</td>
                      <td className="px-4 py-3">{staffName(v.assignedExecutiveId)}</td>
                      <td className="px-4 py-3">
                        <select
                          value={v.status}
                          onChange={async (e) => {
                            const updated = await fnSaveVisit({
                              data: { visit: { ...v, status: e.target.value as SiteVisitRecord["status"] } },
                            });
                            setData((d) => (d ? { ...d, visits: updated } : d));
                            notify(`Visit status updated → ${e.target.value}`);
                          }}
                          className="bg-white/5 border border-white/15 rounded-lg px-2 py-1 text-[11px] uppercase"
                        >
                          <option value="scheduled" className="bg-[#0b1422]">Scheduled</option>
                          <option value="completed" className="bg-[#0b1422]">Completed</option>
                          <option value="rescheduled" className="bg-[#0b1422]">Rescheduled</option>
                          <option value="cancelled" className="bg-[#0b1422]">Cancelled</option>
                          <option value="no_show" className="bg-[#0b1422]">No-Show</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 8. BOOKINGS */}
        {tab === "bookings" && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                onClick={() => setShowNewBooking(true)}
                className="px-4 py-2 rounded-xl bg-[#00BFFF] text-[#04090f] text-xs font-bold flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Create Booking
              </button>
            </div>
            <div className={`${cardCls} p-0 overflow-hidden`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/[0.04] border-b border-white/10 text-[10px] uppercase tracking-wider text-white/50">
                    <tr>
                      <th className="px-4 py-3">Booking Code</th>
                      <th className="px-4 py-3">Plot</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Agreed Value</th>
                      <th className="px-4 py-3">Received</th>
                      <th className="px-4 py-3">Payment Plan</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/6">
                    {data.bookings.map((b) => (
                      <tr key={b.id}>
                        <td className="px-4 py-3 font-bold text-[#00BFFF]">{b.bookingCode}</td>
                        <td className="px-4 py-3 font-semibold">{b.plotCode}</td>
                        <td className="px-4 py-3">
                          <div>{b.customerName}</div>
                          <div className="text-[11px] text-white/50">{b.customerPhone}</div>
                        </td>
                        <td className="px-4 py-3 font-semibold">{formatINR(b.agreedPrice)}</td>
                        <td className="px-4 py-3 text-emerald-300">{formatINR(b.bookingAmount)}</td>
                        <td className="px-4 py-3 text-white/70">{b.paymentPlan}</td>
                        <td className="px-4 py-3 uppercase text-[10px] font-bold">{b.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 9. PAYMENTS & COLLECTIONS */}
        {tab === "payments" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className={cardCls}>
                <p className="text-[10px] uppercase tracking-wider text-white/50">Verified Collected</p>
                <p className="font-serif text-3xl text-emerald-300 mt-1">{formatINR(kpis.verifiedCollected)}</p>
              </div>
              <div className={cardCls}>
                <p className="text-[10px] uppercase tracking-wider text-white/50">Pending Verification</p>
                <p className="font-serif text-3xl text-amber-300 mt-1">{formatINR(kpis.pendingCollected)}</p>
              </div>
              <div className={`${cardCls} flex items-center justify-between`}>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-white/50">Outstanding Receivable</p>
                  <p className="font-serif text-3xl text-[#00BFFF] mt-1">
                    {formatINR(Math.max(0, kpis.bookingValue - kpis.verifiedCollected))}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setNewPayment((p) => ({ ...p, bookingId: data.bookings[0]?.id || "" }));
                    setShowNewPayment(true);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[#00BFFF] text-[#04090f] text-xs font-bold"
                >
                  + Record
                </button>
              </div>
            </div>

            <div className={`${cardCls} p-0 overflow-hidden`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/[0.04] border-b border-white/10 text-[10px] uppercase tracking-wider text-white/50">
                    <tr>
                      <th className="px-4 py-3">Receipt No</th>
                      <th className="px-4 py-3">Customer / Plot</th>
                      <th className="px-4 py-3">Milestone</th>
                      <th className="px-4 py-3">Mode / Ref</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/6">
                    {data.payments.map((pay) => (
                      <tr key={pay.id}>
                        <td className="px-4 py-3 font-bold text-[#00BFFF]">{pay.receiptNo}</td>
                        <td className="px-4 py-3">{pay.customerName} · {pay.plotCode}</td>
                        <td className="px-4 py-3 text-white/70">{pay.milestone}</td>
                        <td className="px-4 py-3 uppercase text-white/70">{pay.paymentMode} · {pay.referenceNo || "—"}</td>
                        <td className="px-4 py-3 font-bold">{formatINR(pay.amount)}</td>
                        <td className="px-4 py-3">
                          <select
                            value={pay.status}
                            onChange={async (e) => {
                              const updated = await fnSavePayment({
                                data: { payment: { ...pay, status: e.target.value as PaymentRecord["status"] }, actorEmail: user?.email },
                              });
                              setData((d) => (d ? { ...d, payments: updated } : d));
                              notify(`Receipt ${pay.receiptNo} marked ${e.target.value}`);
                            }}
                            className="bg-white/5 border border-white/15 rounded-lg px-2 py-1 text-[11px] uppercase"
                          >
                            <option value="pending" className="bg-[#0b1422]">Pending</option>
                            <option value="verified" className="bg-[#0b1422]">Verified</option>
                            <option value="bounced" className="bg-[#0b1422]">Bounced</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 10. CAMPAIGN PERFORMANCE */}
        {tab === "campaigns" && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                onClick={() => setShowNewCampaign(true)}
                className="px-4 py-2 rounded-xl bg-[#00BFFF] text-[#04090f] text-xs font-bold flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Add Campaign
              </button>
            </div>
            <div className={`${cardCls} p-0 overflow-hidden`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/[0.04] border-b border-white/10 text-[10px] uppercase tracking-wider text-white/50">
                    <tr>
                      <th className="px-4 py-3">Campaign</th>
                      <th className="px-4 py-3">UTM Key</th>
                      <th className="px-4 py-3">Platform</th>
                      <th className="px-4 py-3">Spend</th>
                      <th className="px-4 py-3">Leads</th>
                      <th className="px-4 py-3">CPL</th>
                      <th className="px-4 py-3">Bookings</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/6">
                    {data.campaigns.map((cmp) => {
                      const leads = data.leads.filter((l) => l.utmCampaign === cmp.utmCampaign && !l.isDuplicate);
                      const booked = leads.filter((l) => l.stage === "booked").length;
                      const cpl = leads.length ? Math.round(cmp.budgetSpent / leads.length) : 0;
                      return (
                        <tr key={cmp.id}>
                          <td className="px-4 py-3 font-semibold text-white">{cmp.name}</td>
                          <td className="px-4 py-3 text-[#00BFFF]">{cmp.utmCampaign}</td>
                          <td className="px-4 py-3 uppercase text-white/70">{cmp.platform}</td>
                          <td className="px-4 py-3">{formatINR(cmp.budgetSpent)}</td>
                          <td className="px-4 py-3 font-bold">{leads.length}</td>
                          <td className="px-4 py-3">{cpl ? formatINR(cpl) : "—"}</td>
                          <td className="px-4 py-3 text-emerald-300 font-bold">{booked}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 11. REPORTS */}
        {tab === "reports" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-xl bg-white/5 p-1 border border-white/10 text-xs">
                {(["daily", "monthly"] as const).map((w) => (
                  <button
                    key={w}
                    onClick={() => setReportWindow(w)}
                    className={`px-4 py-1.5 rounded-lg capitalize font-semibold ${
                      reportWindow === w ? "bg-[#00BFFF] text-[#04090f]" : "text-white/60"
                    }`}
                  >
                    {w} Report
                  </button>
                ))}
              </div>
              <button
                onClick={() =>
                  exportTableCsv(
                    `kasmandi-${reportWindow}-report.csv`,
                    ["Metric", "Value"],
                    [
                      ["Report Window", reportWindow],
                      ["Total Leads", kpis.totalLeads],
                      ["Qualified Leads", kpis.qualified],
                      ["Available Plots", kpis.availablePlots],
                      ["Booked/Sold Plots", kpis.bookedPlots],
                      ["Verified Collections (INR)", kpis.verifiedCollected],
                      ["Booking Value (INR)", kpis.bookingValue],
                      ["TRUVI CRM Sync Rate (%)", kpis.syncRate],
                    ],
                  )
                }
                className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Export {reportWindow} CSV
              </button>
            </div>

            <div className="grid lg:grid-cols-2 gap-5">
              <div className={cardCls}>
                <h3 className="text-xs font-bold uppercase tracking-wider text-white/70 mb-3">
                  {reportWindow === "daily" ? "Today's Pipeline Distribution" : "Monthly Funnel Summary"}
                </h3>
                <PipelineBarChart leads={projectLeads} />
              </div>
              <div className={cardCls}>
                <h3 className="text-xs font-bold uppercase tracking-wider text-white/70 mb-3">Channel Attribution</h3>
                <SourcePerformanceChart leads={projectLeads} />
              </div>
            </div>
          </div>
        )}

        {/* 12. GOVERNANCE: PROJECTS, TRUVI CRM SYNC, RBAC & AUDIT */}
        {tab === "governance" && (
          <div className="space-y-6">
            {/* Multi-Project Registry */}
            <div className={cardCls}>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#00BFFF] flex items-center gap-2">
                  <Building2 className="w-4 h-4" /> Multi-Project Registry (Scalable Architecture)
                </h3>
                <button
                  onClick={() => setShowNewProject(true)}
                  className="px-3 py-1.5 rounded-lg bg-[#00BFFF] text-[#04090f] text-xs font-bold"
                >
                  + Add Future Project
                </button>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {data.projects.map((p) => (
                  <div key={p.id} className="rounded-xl bg-white/[0.03] border border-white/10 p-3.5 text-xs">
                    <div className="font-bold text-white">{p.name}</div>
                    <div className="text-[11px] text-white/50">{p.code} · {p.locationLabel}</div>
                    <div className="mt-2 flex justify-between text-[10px]">
                      <span className="text-[#00BFFF] uppercase font-bold">{p.status}</span>
                      <span>Base ₹{p.baseRateSqft}/sqft</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* TRUVI CRM Sync Log */}
            <div className={cardCls}>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#00BFFF] mb-3">
                TRUVI CRM Integration Logs ({data.truviConfigured ? "LIVE MODE" : "SANDBOX MODE"})
              </h3>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {data.crmLogs.map((log) => (
                  <div key={log.id} className="rounded-xl bg-white/[0.03] border border-white/8 p-3 text-xs flex flex-wrap justify-between gap-2">
                    <div>
                      <div className="font-semibold text-white">
                        {log.leadName} · <span className="text-[#00BFFF]">{log.endpoint}</span>
                      </div>
                      <div className="text-[11px] text-white/50">{log.payloadSummary}</div>
                    </div>
                    <div className="text-right">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${log.status === "synced" ? "bg-emerald-500/20 text-emerald-300" : log.status === "duplicate" ? "bg-amber-500/20 text-amber-300" : "bg-rose-500/20 text-rose-300"}`}>
                        {log.status} ({log.responseStatus})
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* RBAC Matrix */}
            <div className={cardCls}>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#00BFFF] mb-3">
                Role-Based Access Control (RBAC) Matrix
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                {Object.entries(ROLE_PERMISSIONS).map(([role, perms]) => (
                  <div key={role} className="rounded-xl bg-white/[0.03] border border-white/8 p-3">
                    <div className="font-bold text-white uppercase text-[11px]">{role.replace("_", " ")}</div>
                    <div className="text-[10px] text-white/55 mt-1 leading-relaxed">
                      {perms.join(", ")}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Audit Trail */}
            <div className={cardCls}>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#00BFFF] mb-3">
                Immutable Audit Log Trail
              </h3>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {data.auditLogs.map((a) => (
                  <div key={a.id} className="rounded-xl bg-white/[0.03] border border-white/8 p-3 text-xs flex justify-between gap-3">
                    <div>
                      <span className="font-bold text-[#00BFFF]">{a.action}</span>
                      <span className="text-white/50 ml-2">by {a.actorEmail} ({a.actorRole})</span>
                      <p className="text-white/80 mt-0.5">{a.summary}</p>
                    </div>
                    <span className="text-[10px] text-white/40 shrink-0">{new Date(a.createdAt).toLocaleString("en-IN")}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* LEAD DETAIL DRAWER */}
      {selectedLead && (
        <div className="fixed inset-0 z-[9990] bg-black/65 flex justify-end" onClick={() => setSelectedLead(null)}>
          <div className="w-full max-w-md bg-[#081220] border-l border-white/10 p-6 overflow-y-auto space-y-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#00BFFF] font-bold">{selectedLead.id}</p>
                <h3 className="font-serif text-2xl">{selectedLead.name}</h3>
                <p className="text-xs text-white/55">{selectedLead.phone} · {selectedLead.city}</p>
              </div>
              <button onClick={() => setSelectedLead(null)} className="p-1.5 rounded-lg border border-white/15">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl bg-white/5 p-3">
                <p className="text-white/40 text-[10px]">Budget</p>
                <p className="font-semibold mt-0.5">{selectedLead.budget}</p>
              </div>
              <div className="rounded-xl bg-white/5 p-3">
                <p className="text-white/40 text-[10px]">Plot Size / ID</p>
                <p className="font-semibold mt-0.5">{selectedLead.interestedPlotCode || selectedLead.preferredPlotSize}</p>
              </div>
              <div className="rounded-xl bg-white/5 p-3">
                <p className="text-white/40 text-[10px]">UTM Source</p>
                <p className="font-semibold mt-0.5">{selectedLead.utmSource || selectedLead.source}</p>
              </div>
              <div className="rounded-xl bg-white/5 p-3">
                <p className="text-white/40 text-[10px]">Campaign</p>
                <p className="font-semibold mt-0.5">{selectedLead.utmCampaign || "direct"}</p>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <label className="text-white/50 text-[10px] uppercase font-bold">Assign Executive</label>
              <select
                value={selectedLead.assignedExecutiveId || ""}
                onChange={async (e) => {
                  const updated = await fnUpdateLead({ data: { leadId: selectedLead.id, assignedExecutiveId: e.target.value } });
                  setSelectedLead(updated);
                  setData((d) => (d ? { ...d, leads: d.leads.map((l) => (l.id === updated.id ? updated : l)) } : d));
                  notify("Executive reassigned");
                }}
                className={`${inputCls} w-full`}
              >
                {executives.map((ex) => (
                  <option key={ex.id} value={ex.id} className="bg-[#0b1422]">{ex.fullName}</option>
                ))}
              </select>
            </div>

            <div className="flex gap-2">
              <button
                onClick={async () => {
                  const res = await fnRetryTruvi({ data: { leadId: selectedLead.id } });
                  setSelectedLead(res.lead);
                  setData((d) =>
                    d
                      ? {
                          ...d,
                          leads: d.leads.map((l) => (l.id === res.lead.id ? res.lead : l)),
                          crmLogs: [res.log, ...d.crmLogs],
                        }
                      : d,
                  );
                  notify(`TRUVI Sync: ${res.log.status.toUpperCase()}`);
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#004aad] text-xs font-bold hover:bg-[#005ad1]"
              >
                Re-sync TRUVI CRM
              </button>
              <a
                href={buildWhatsAppLink(selectedLead.whatsapp || selectedLead.phone, `Hello ${selectedLead.name}, sharing Kasmandi Kalan details.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2.5 rounded-xl bg-[#25D366] text-xs font-bold text-center"
              >
                WhatsApp Lead
              </a>
            </div>

            <div className="space-y-2">
              <textarea
                rows={2}
                value={leadNote}
                onChange={(e) => setLeadNote(e.target.value)}
                placeholder="Add follow-up call note..."
                className={`${inputCls} w-full`}
              />
              <button
                onClick={async () => {
                  if (!leadNote.trim()) return;
                  const updated = await fnUpdateLead({
                    data: { leadId: selectedLead.id, note: leadNote, actorName: user?.email || "Admin" },
                  });
                  setLeadNote("");
                  setSelectedLead(updated);
                  setData((d) => (d ? { ...d, leads: d.leads.map((l) => (l.id === updated.id ? updated : l)) } : d));
                  notify("Follow-up note added");
                }}
                className="w-full py-2 rounded-xl bg-[#00BFFF] text-[#04090f] text-xs font-bold"
              >
                Save Follow-Up Note
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-[10px] uppercase tracking-wider text-white/45 font-bold">Activity Timeline</p>
              {selectedLead.activities.map((act) => (
                <div key={act.id} className="rounded-xl bg-white/[0.04] border border-white/8 p-3 text-xs">
                  <div className="flex justify-between text-[10px] text-white/40">
                    <span className="uppercase text-[#00BFFF] font-bold">{act.type}</span>
                    <span>{new Date(act.createdAt).toLocaleString("en-IN")}</span>
                  </div>
                  <p className="text-white/85 mt-1">{act.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* EDIT PLOT MODAL */}
      {editingPlot && (
        <div className="fixed inset-0 z-[9990] bg-black/70 flex items-center justify-center p-4" onClick={() => setEditingPlot(null)}>
          <div className="bg-[#081220] border border-white/15 rounded-2xl p-6 w-full max-w-md space-y-3" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-serif text-2xl">Edit Plot {editingPlot.plotCode}</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <input value={editingPlot.plotCode} onChange={(e) => setEditingPlot({ ...editingPlot, plotCode: e.target.value })} placeholder="Plot Code" className={inputCls} />
              <input value={editingPlot.blockName} onChange={(e) => setEditingPlot({ ...editingPlot, blockName: e.target.value })} placeholder="Block" className={inputCls} />
              <input type="number" value={editingPlot.sizeSqft} onChange={(e) => setEditingPlot({ ...editingPlot, sizeSqft: Number(e.target.value) })} placeholder="Size sqft" className={inputCls} />
              <input value={editingPlot.dimensions} onChange={(e) => setEditingPlot({ ...editingPlot, dimensions: e.target.value })} placeholder="Dimensions" className={inputCls} />
              <input type="number" value={editingPlot.ratePerSqft} onChange={(e) => setEditingPlot({ ...editingPlot, ratePerSqft: Number(e.target.value) })} placeholder="Rate / sqft" className={inputCls} />
              <input type="number" value={editingPlot.plcPercent} onChange={(e) => setEditingPlot({ ...editingPlot, plcPercent: Number(e.target.value) })} placeholder="PLC %" className={inputCls} />
              <select value={editingPlot.status} onChange={(e) => setEditingPlot({ ...editingPlot, status: e.target.value as PlotStatus })} className={`${inputCls} col-span-2`}>
                <option value="available" className="bg-[#0b1422]">Available</option>
                <option value="hold" className="bg-[#0b1422]">On Hold</option>
                <option value="booked" className="bg-[#0b1422]">Booked</option>
                <option value="sold" className="bg-[#0b1422]">Sold</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setEditingPlot(null)} className="px-4 py-2 rounded-xl border border-white/15 text-xs">Cancel</button>
              <button
                onClick={async () => {
                  const saved = await fnUpsertPlot({ data: { plot: editingPlot, actorEmail: user?.email } });
                  setData((d) => {
                    if (!d) return d;
                    const exists = d.plots.some((p) => p.id === saved.id);
                    return {
                      ...d,
                      plots: exists ? d.plots.map((p) => (p.id === saved.id ? saved : p)) : [...d.plots, saved],
                    };
                  });
                  setEditingPlot(null);
                  notify(`Saved plot ${saved.plotCode} live!`);
                }}
                className="px-4 py-2 rounded-xl bg-[#00BFFF] text-[#04090f] text-xs font-bold"
              >
                Save Live
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD STAFF MODAL */}
      {showAddStaff && (
        <div className="fixed inset-0 z-[9990] bg-black/70 flex items-center justify-center p-4" onClick={() => setShowAddStaff(null)}>
          <div className="bg-[#081220] border border-white/15 rounded-2xl p-6 w-full max-w-sm space-y-3" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-serif text-2xl capitalize">Add {showAddStaff.replace("_", " ")}</h3>
            <input value={newStaff.fullName} onChange={(e) => setNewStaff({ ...newStaff, fullName: e.target.value })} placeholder="Full Name" className={`${inputCls} w-full`} />
            <input value={newStaff.email} onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })} placeholder="Email" className={`${inputCls} w-full`} />
            <input value={newStaff.phone} onChange={(e) => setNewStaff({ ...newStaff, phone: e.target.value })} placeholder="Phone" className={`${inputCls} w-full`} />
            <input type="number" value={newStaff.leadCapacity} onChange={(e) => setNewStaff({ ...newStaff, leadCapacity: Number(e.target.value) })} placeholder="Lead Capacity" className={`${inputCls} w-full`} />
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowAddStaff(null)} className="px-4 py-2 rounded-xl border border-white/15 text-xs">Cancel</button>
              <button
                onClick={async () => {
                  const member: StaffMember = {
                    id: `stf-${Date.now()}`,
                    fullName: newStaff.fullName,
                    email: newStaff.email,
                    phone: newStaff.phone,
                    role: showAddStaff,
                    active: true,
                    leadCapacity: newStaff.leadCapacity,
                    assignedProjects: [selectedProjectId],
                    callsToday: 0,
                  };
                  const staff = await fnSaveStaff({ data: { member, actorEmail: user?.email } });
                  setData((d) => (d ? { ...d, staff } : d));
                  setShowAddStaff(null);
                  setNewStaff({ fullName: "", email: "", phone: "", leadCapacity: 40 });
                  notify("Staff member added");
                }}
                className="px-4 py-2 rounded-xl bg-[#00BFFF] text-[#04090f] text-xs font-bold"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* NEW BOOKING MODAL */}
      {showNewBooking && (
        <div className="fixed inset-0 z-[9990] bg-black/70 flex items-center justify-center p-4" onClick={() => setShowNewBooking(false)}>
          <div className="bg-[#081220] border border-white/15 rounded-2xl p-6 w-full max-w-md space-y-3" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-serif text-2xl">Create Plot Booking</h3>
            <select value={newBooking.plotCode} onChange={(e) => {
              const p = projectPlots.find((x) => x.plotCode === e.target.value);
              setNewBooking({ ...newBooking, plotCode: e.target.value, agreedPrice: p?.totalPrice || 1500000 });
            }} className={`${inputCls} w-full`}>
              <option value="" className="bg-[#0b1422]">Select Available Plot</option>
              {projectPlots.filter((p) => p.status === "available" || p.status === "hold").map((p) => (
                <option key={p.id} value={p.plotCode} className="bg-[#0b1422]">{p.plotCode} — {p.sizeSqft} sqft ({formatINR(p.totalPrice)})</option>
              ))}
            </select>
            <input value={newBooking.customerName} onChange={(e) => setNewBooking({ ...newBooking, customerName: e.target.value })} placeholder="Customer Name" className={`${inputCls} w-full`} />
            <input value={newBooking.customerPhone} onChange={(e) => setNewBooking({ ...newBooking, customerPhone: e.target.value })} placeholder="Customer Phone" className={`${inputCls} w-full`} />
            <div className="grid grid-cols-2 gap-2">
              <input type="number" value={newBooking.agreedPrice} onChange={(e) => setNewBooking({ ...newBooking, agreedPrice: Number(e.target.value) })} placeholder="Agreed Price" className={inputCls} />
              <input type="number" value={newBooking.bookingAmount} onChange={(e) => setNewBooking({ ...newBooking, bookingAmount: Number(e.target.value) })} placeholder="Token Amount" className={inputCls} />
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowNewBooking(false)} className="px-4 py-2 rounded-xl border border-white/15 text-xs">Cancel</button>
              <button
                onClick={async () => {
                  const plot = projectPlots.find((p) => p.plotCode === newBooking.plotCode);
                  if (!plot) return;
                  const res = await fnCreateBooking({
                    data: {
                      booking: {
                        projectId: selectedProjectId,
                        plotId: plot.id,
                        plotCode: plot.plotCode,
                        customerName: newBooking.customerName,
                        customerPhone: newBooking.customerPhone,
                        agreedPrice: newBooking.agreedPrice,
                        bookingAmount: newBooking.bookingAmount,
                        paymentPlan: newBooking.paymentPlan,
                        bookingDate: new Date().toISOString().split("T")[0],
                        status: "confirmed",
                      } as Omit<BookingRecord, "id" | "bookingCode" | "createdAt">,
                      actorEmail: user?.email,
                    },
                  });
                  setData((d) => (d ? { ...d, bookings: res.bookings, plots: res.plots } : d));
                  setShowNewBooking(false);
                  notify(`Plot ${plot.plotCode} booked & synced live!`);
                }}
                className="px-4 py-2 rounded-xl bg-[#00BFFF] text-[#04090f] text-xs font-bold"
              >
                Confirm Booking
              </button>
            </div>
          </div>
        </div>
      )}

      {/* NEW PAYMENT MODAL */}
      {showNewPayment && (
        <div className="fixed inset-0 z-[9990] bg-black/70 flex items-center justify-center p-4" onClick={() => setShowNewPayment(false)}>
          <div className="bg-[#081220] border border-white/15 rounded-2xl p-6 w-full max-w-md space-y-3" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-serif text-2xl">Record Payment Receipt</h3>
            <select value={newPayment.bookingId} onChange={(e) => setNewPayment({ ...newPayment, bookingId: e.target.value })} className={`${inputCls} w-full`}>
              {data.bookings.map((b) => (
                <option key={b.id} value={b.id} className="bg-[#0b1422]">{b.bookingCode} · {b.customerName} ({b.plotCode})</option>
              ))}
            </select>
            <input type="number" value={newPayment.amount} onChange={(e) => setNewPayment({ ...newPayment, amount: Number(e.target.value) })} placeholder="Amount (INR)" className={`${inputCls} w-full`} />
            <div className="grid grid-cols-2 gap-2">
              <select value={newPayment.paymentMode} onChange={(e) => setNewPayment({ ...newPayment, paymentMode: e.target.value as PaymentRecord["paymentMode"] })} className={inputCls}>
                <option value="upi" className="bg-[#0b1422]">UPI</option>
                <option value="bank_transfer" className="bg-[#0b1422]">NEFT/RTGS</option>
                <option value="cheque" className="bg-[#0b1422]">Cheque</option>
                <option value="loan" className="bg-[#0b1422]">Bank Loan</option>
                <option value="cash" className="bg-[#0b1422]">Cash</option>
              </select>
              <input value={newPayment.referenceNo} onChange={(e) => setNewPayment({ ...newPayment, referenceNo: e.target.value })} placeholder="UTR / Ref No" className={inputCls} />
            </div>
            <input value={newPayment.milestone} onChange={(e) => setNewPayment({ ...newPayment, milestone: e.target.value })} placeholder="Milestone" className={`${inputCls} w-full`} />
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowNewPayment(false)} className="px-4 py-2 rounded-xl border border-white/15 text-xs">Cancel</button>
              <button
                onClick={async () => {
                  const bk = data.bookings.find((b) => b.id === newPayment.bookingId);
                  if (!bk) return;
                  const payment: PaymentRecord = {
                    id: `pay-${Date.now()}`,
                    bookingId: bk.id,
                    bookingCode: bk.bookingCode,
                    plotCode: bk.plotCode,
                    customerName: bk.customerName,
                    receiptNo: `TD-RCP-${Date.now().toString().slice(-6)}`,
                    amount: newPayment.amount,
                    paymentMode: newPayment.paymentMode,
                    referenceNo: newPayment.referenceNo,
                    milestone: newPayment.milestone,
                    paidAt: new Date().toISOString(),
                    status: "verified",
                    collectedBy: user?.email || "Accounts",
                  };
                  const payments = await fnSavePayment({ data: { payment, actorEmail: user?.email } });
                  setData((d) => (d ? { ...d, payments } : d));
                  setShowNewPayment(false);
                  notify(`Receipt ${payment.receiptNo} recorded!`);
                }}
                className="px-4 py-2 rounded-xl bg-[#00BFFF] text-[#04090f] text-xs font-bold"
              >
                Save Receipt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* NEW CAMPAIGN MODAL */}
      {showNewCampaign && (
        <div className="fixed inset-0 z-[9990] bg-black/70 flex items-center justify-center p-4" onClick={() => setShowNewCampaign(false)}>
          <div className="bg-[#081220] border border-white/15 rounded-2xl p-6 w-full max-w-sm space-y-3" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-serif text-2xl">Add Campaign</h3>
            <input value={newCampaign.name} onChange={(e) => setNewCampaign({ ...newCampaign, name: e.target.value })} placeholder="Campaign Name" className={`${inputCls} w-full`} />
            <input value={newCampaign.utmCampaign} onChange={(e) => setNewCampaign({ ...newCampaign, utmCampaign: e.target.value })} placeholder="utm_campaign key" className={`${inputCls} w-full`} />
            <input type="number" value={newCampaign.budgetSpent} onChange={(e) => setNewCampaign({ ...newCampaign, budgetSpent: Number(e.target.value) })} placeholder="Budget Spent (INR)" className={`${inputCls} w-full`} />
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowNewCampaign(false)} className="px-4 py-2 rounded-xl border border-white/15 text-xs">Cancel</button>
              <button
                onClick={async () => {
                  const campaign: CampaignRecord = {
                    id: `cmp-${Date.now()}`,
                    projectId: selectedProjectId,
                    ...newCampaign,
                    startDate: new Date().toISOString().split("T")[0],
                    status: "active",
                  };
                  const campaigns = await fnSaveCampaign({ data: { campaign } });
                  setData((d) => (d ? { ...d, campaigns } : d));
                  setShowNewCampaign(false);
                  notify("Campaign added");
                }}
                className="px-4 py-2 rounded-xl bg-[#00BFFF] text-[#04090f] text-xs font-bold"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD FUTURE PROJECT MODAL */}
      {showNewProject && (
        <div className="fixed inset-0 z-[9990] bg-black/70 flex items-center justify-center p-4" onClick={() => setShowNewProject(false)}>
          <div className="bg-[#081220] border border-white/15 rounded-2xl p-6 w-full max-w-sm space-y-3" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-serif text-2xl">Add Future Project</h3>
            <input value={newProject.name} onChange={(e) => setNewProject({ ...newProject, name: e.target.value })} placeholder="Project Name" className={`${inputCls} w-full`} />
            <input value={newProject.slug} onChange={(e) => setNewProject({ ...newProject, slug: e.target.value })} placeholder="URL slug (e.g. sitapur-greens)" className={`${inputCls} w-full`} />
            <input value={newProject.code} onChange={(e) => setNewProject({ ...newProject, code: e.target.value.toUpperCase() })} placeholder="TRUVI Code (e.g. SG-LKO-03)" className={`${inputCls} w-full`} />
            <input value={newProject.locationLabel} onChange={(e) => setNewProject({ ...newProject, locationLabel: e.target.value })} placeholder="Location" className={`${inputCls} w-full`} />
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowNewProject(false)} className="px-4 py-2 rounded-xl border border-white/15 text-xs">Cancel</button>
              <button
                onClick={async () => {
                  const projects = await fnSaveProject({
                    data: { project: newProject as Partial<PlatformProject> & { name: string; slug: string; code: string }, actorEmail: user?.email },
                  });
                  setData((d) => (d ? { ...d, projects } : d));
                  setShowNewProject(false);
                  notify(`Project ${newProject.name} registered!`);
                }}
                className="px-4 py-2 rounded-xl bg-[#00BFFF] text-[#04090f] text-xs font-bold"
              >
                Register Project
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
