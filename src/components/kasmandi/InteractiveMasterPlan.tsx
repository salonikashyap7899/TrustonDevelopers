import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Search,
  Map as MapIcon,
  Table2,
  Download,
  X,
  Compass,
  Route,
  Maximize2,
  MessageCircle,
  Calendar,
  CheckCircle2,
  IndianRupee,
  Box,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Crosshair,
} from "lucide-react";
import { Township3DScene } from "@/components/kasmandi/Township3DScene";
import {
  PLOT_STATUS_META,
  type PlotCategory,
  type PlotRecord,
  type PlotStatus,
} from "@/data/kasmandi";
import { buildWhatsAppLink, calculateMonthlyEmi, calculatePlotPrice, formatINR } from "@/lib/pricing";

interface InteractiveMasterPlanProps {
  plots: PlotRecord[];
  projectName?: string;
  whatsappNumber?: string;
  onEnquirePlot?: (plot: PlotRecord) => void;
  defaultView?: "3d" | "map" | "table";
}

export function InteractiveMasterPlan({
  plots,
  projectName = "Kasmandi Kalan Enclave",
  whatsappNumber = "919616061166",
  onEnquirePlot,
  defaultView = "map",
}: InteractiveMasterPlanProps) {
  const [view, setView] = useState<"3d" | "map" | "table">(defaultView);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [blockFilter, setBlockFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | PlotStatus>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<"ALL" | PlotCategory>("ALL");
  const [sizeFilter, setSizeFilter] = useState<"ALL" | "small" | "medium" | "large">("ALL");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"code" | "price_asc" | "price_desc" | "size_desc">("code");
  const [hoveredPlot, setHoveredPlot] = useState<PlotRecord | null>(null);
  const [selectedPlot, setSelectedPlot] = useState<PlotRecord | null>(null);
  const [buyerType, setBuyerType] = useState<"male" | "female" | "joint">("male");

  const blocks = useMemo(
    () => ["ALL", ...Array.from(new Set(plots.map((p) => p.blockName))).sort()],
    [plots],
  );

  const stats = useMemo(
    () => ({
      total: plots.length,
      available: plots.filter((p) => p.status === "available").length,
      hold: plots.filter((p) => p.status === "hold").length,
      booked: plots.filter((p) => p.status === "booked").length,
      sold: plots.filter((p) => p.status === "sold").length,
    }),
    [plots],
  );

  const matchesFilter = (p: PlotRecord) => {
    if (blockFilter !== "ALL" && p.blockName !== blockFilter) return false;
    if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
    if (categoryFilter !== "ALL" && p.category !== categoryFilter) return false;
    if (sizeFilter === "small" && p.sizeSqft > 1200) return false;
    if (sizeFilter === "medium" && (p.sizeSqft <= 1200 || p.sizeSqft > 1600)) return false;
    if (sizeFilter === "large" && p.sizeSqft <= 1600) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        p.plotCode.toLowerCase().includes(q) ||
        p.blockName.toLowerCase().includes(q) ||
        p.dimensions.toLowerCase().includes(q) ||
        p.facing.toLowerCase().includes(q)
      );
    }
    return true;
  };

  const filteredPlots = useMemo(() => {
    const arr = plots.filter(matchesFilter);
    return [...arr].sort((a, b) => {
      if (sortBy === "price_asc") return a.totalPrice - b.totalPrice;
      if (sortBy === "price_desc") return b.totalPrice - a.totalPrice;
      if (sortBy === "size_desc") return b.sizeSqft - a.sizeSqft;
      return a.plotCode.localeCompare(b.plotCode);
    });
  }, [plots, blockFilter, statusFilter, categoryFilter, sizeFilter, search, sortBy]);

  const matchedIds = useMemo(() => new Set(filteredPlots.map((p) => p.id)), [filteredPlots]);

  const exportCsv = () => {
    const headers = [
      "Plot ID",
      "Block",
      "Phase",
      "Category",
      "Size (sqft)",
      "Dimensions",
      "Facing",
      "Road Width (ft)",
      "Rate (INR/sqft)",
      "PLC (%)",
      "Dev Charges (INR)",
      "Est. Total (INR)",
      "Status",
    ];
    const rows = filteredPlots.map((p) => [
      p.plotCode,
      p.blockName,
      p.phase,
      p.category,
      p.sizeSqft,
      p.dimensions,
      p.facing,
      p.roadWidthFt,
      p.ratePerSqft,
      p.plcPercent,
      p.devCharges,
      p.totalPrice,
      p.status,
    ]);
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "kasmandi-kalan-plot-inventory.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const selectedBreakdown = selectedPlot
    ? calculatePlotPrice({
        sizeSqft: selectedPlot.sizeSqft,
        ratePerSqft: selectedPlot.ratePerSqft,
        plcPercent: selectedPlot.plcPercent,
        devCharges: selectedPlot.devCharges,
        buyerType,
      })
    : null;

  return (
    <div className="space-y-5">
      {/* Live KPI Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-700 text-[11px] font-bold uppercase tracking-wider">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          High priority feature · Interactive Plot Inventory
        </div>
        <span className="text-[11px] text-[#0d1b2e]/55">
          Available (Green) · On Hold (Yellow) · Booked (Blue) · Sold (Red)
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: "Total Plots", val: stats.total, color: "text-[#0d1b2e]", bg: "bg-white border-black/8" },
          { label: "Available", val: stats.available, color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200" },
          { label: "On Hold", val: stats.hold, color: "text-yellow-800", bg: "bg-yellow-50 border-yellow-300" },
          { label: "Booked", val: stats.booked, color: "text-sky-700", bg: "bg-sky-50 border-sky-200" },
          { label: "Sold", val: stats.sold, color: "text-rose-700", bg: "bg-rose-50 border-rose-200" },
        ].map((item) => (
          <div key={item.label} className={`rounded-xl border px-4 py-3 ${item.bg}`}>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#0d1b2e]/55 font-semibold">{item.label}</p>
            <p className={`font-serif text-2xl sm:text-3xl font-semibold mt-0.5 ${item.color}`}>{item.val}</p>
          </div>
        ))}
      </div>

      {/* Filters & View Toolbar */}
      <div className="bg-white rounded-2xl border border-black/8 p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center gap-3 justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {blocks.map((blk) => (
              <button
                key={blk}
                onClick={() => setBlockFilter(blk)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  blockFilter === blk
                    ? "bg-[#004aad] text-white shadow-sm"
                    : "bg-[#f4f7fc] text-[#0d1b2e]/70 hover:bg-[#e5ecf8]"
                }`}
              >
                {blk === "ALL" ? "All Blocks" : blk}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-full bg-[#f4f7fc] p-1 border border-black/6">
              <button
                onClick={() => setView("map")}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition ${
                  view === "map" ? "bg-emerald-600 text-white shadow-sm" : "text-[#0d1b2e]/75 hover:text-[#0d1b2e]"
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" /> Master Plan
              </button>
              <button
                onClick={() => setView("3d")}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition ${
                  view === "3d" ? "bg-[#004aad] text-white shadow-sm" : "text-[#0d1b2e]/75 hover:text-[#0d1b2e]"
                }`}
              >
                <Box className="w-3.5 h-3.5" /> 3D View
              </button>
              <button
                onClick={() => setView("table")}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition ${
                  view === "table" ? "bg-[#004aad] text-white shadow-sm" : "text-[#0d1b2e]/75 hover:text-[#0d1b2e]"
                }`}
              >
                <Table2 className="w-3.5 h-3.5" /> Plot List
              </button>
            </div>
            <button
              onClick={exportCsv}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-black/10 text-xs font-semibold text-[#0d1b2e]/75 hover:border-[#004aad] hover:text-[#004aad] transition"
            >
              <Download className="w-3.5 h-3.5" /> CSV
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#0d1b2e]/40" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Plot ID (e.g. KK-A03)"
              className="w-full pl-8 pr-3 py-2 rounded-lg bg-[#f4f7fc] border border-black/8 text-xs text-[#0d1b2e] focus:outline-none focus:border-[#004aad]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "ALL" | PlotStatus)}
            className="px-3 py-2 rounded-lg bg-[#f4f7fc] border border-black/8 text-xs text-[#0d1b2e] focus:outline-none focus:border-[#004aad]"
          >
            <option value="ALL">All Statuses</option>
            <option value="available">Available Only</option>
            <option value="hold">On Hold</option>
            <option value="booked">Booked</option>
            <option value="sold">Sold</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as "ALL" | PlotCategory)}
            className="px-3 py-2 rounded-lg bg-[#f4f7fc] border border-black/8 text-xs text-[#0d1b2e] focus:outline-none focus:border-[#004aad]"
          >
            <option value="ALL">All Plot Types</option>
            <option value="residential">Residential Standard</option>
            <option value="corner">Corner Plots</option>
            <option value="park_facing">Park-Facing</option>
            <option value="commercial">Commercial Frontage</option>
          </select>

          <select
            value={sizeFilter}
            onChange={(e) => setSizeFilter(e.target.value as "ALL" | "small" | "medium" | "large")}
            className="px-3 py-2 rounded-lg bg-[#f4f7fc] border border-black/8 text-xs text-[#0d1b2e] focus:outline-none focus:border-[#004aad]"
          >
            <option value="ALL">All Sizes</option>
            <option value="small">Up to 1,200 sq ft</option>
            <option value="medium">1,201 – 1,600 sq ft</option>
            <option value="large">Above 1,600 sq ft</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="px-3 py-2 rounded-lg bg-[#f4f7fc] border border-black/8 text-xs text-[#0d1b2e] focus:outline-none focus:border-[#004aad]"
          >
            <option value="code">Sort: Plot ID</option>
            <option value="price_asc">Price: Low → High</option>
            <option value="price_desc">Price: High → Low</option>
            <option value="size_desc">Size: Largest First</option>
          </select>
        </div>
      </div>

      {/* Interactive 3D / 2D / Table Views */}
      {view === "3d" ? (
        <Township3DScene
          plots={plots}
          matchedIds={matchedIds}
          selectedPlot={selectedPlot}
          onSelectPlot={(p) => setSelectedPlot(p)}
        />
      ) : view === "map" ? (
        <div className="bg-white rounded-2xl border border-black/8 shadow-sm overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-black/6 bg-[#0b1f18] text-white">
            <div className="flex flex-wrap items-center gap-4 text-[11px] font-semibold">
              {(["available", "hold", "booked", "sold"] as PlotStatus[]).map((st) => (
                <span key={st} className="inline-flex items-center gap-1.5">
                  <span
                    className="w-3 h-3 rounded-full border-2 shadow-sm"
                    style={{ background: PLOT_STATUS_META[st].stroke, borderColor: "#ffffff" }}
                  />
                  {PLOT_STATUS_META[st].label.toUpperCase()}
                </span>
              ))}
              <span className="text-white/60 hidden sm:inline font-normal">
                Showing {filteredPlots.length} of {plots.length} plots · Click any plot marker for details
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[10px] uppercase tracking-wider text-white/60 mr-1 hidden md:inline">Planta</span>
              <button
                onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.15).toFixed(2)))}
                className="p-1.5 rounded-lg border border-white/20 hover:bg-white/10 transition text-white"
                title="Zoom out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] font-semibold w-12 text-center">{Math.round(zoom * 100)}%</span>
              <button
                onClick={() => setZoom((z) => Math.min(1.65, +(z + 0.15).toFixed(2)))}
                className="p-1.5 rounded-lg border border-white/20 hover:bg-white/10 transition text-white"
                title="Zoom in"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => {
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                }}
                className="p-1.5 rounded-lg border border-white/20 hover:bg-white/10 transition text-white"
                title="Reset view"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="relative overflow-auto bg-[#163024] p-3 sm:p-5">
            {/* Floating Pan D-Pad Control (inspired by satellite master plan UI) */}
            <div className="hidden sm:flex flex-col items-center gap-1 absolute bottom-6 right-6 z-20 bg-[#0b1f18]/90 backdrop-blur-md border border-white/20 rounded-2xl p-2 shadow-xl text-white">
              <button
                type="button"
                onClick={() => setPan((p) => ({ ...p, y: Math.min(120, p.y + 40) }))}
                className="w-7 h-7 rounded-lg hover:bg-white/15 flex items-center justify-center transition"
                title="Pan up"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setPan((p) => ({ ...p, x: Math.min(160, p.x + 40) }))}
                  className="w-7 h-7 rounded-lg hover:bg-white/15 flex items-center justify-center transition"
                  title="Pan left"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                  }}
                  className="w-7 h-7 rounded-lg bg-emerald-600 hover:bg-emerald-500 flex items-center justify-center transition"
                  title="Center map"
                >
                  <Crosshair className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPan((p) => ({ ...p, x: Math.max(-160, p.x - 40) }))}
                  className="w-7 h-7 rounded-lg hover:bg-white/15 flex items-center justify-center transition"
                  title="Pan right"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => setPan((p) => ({ ...p, y: Math.max(-120, p.y - 40) }))}
                className="w-7 h-7 rounded-lg hover:bg-white/15 flex items-center justify-center transition"
                title="Pan down"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
            </div>

            <div
              style={{
                width: `${Math.max(100, zoom * 100)}%`,
                minWidth: 820,
                transform: `translate(${pan.x}px, ${pan.y}px)`,
              }}
              className="transition-all duration-200"
            >
              <svg viewBox="0 0 1120 710" className="w-full h-auto rounded-xl bg-[#f4f7f2] border border-[#cbd5e1] shadow-inner">
                {/* Outer Boundary Wall */}
                <rect x="24" y="24" width="1072" height="662" rx="18" fill="#f7faf4" stroke="#64748b" strokeWidth="3" strokeDasharray="10 6" />

                {/* Top North Label & Compass */}
                <g transform="translate(1030, 62)">
                  <circle r="24" fill="#ffffff" stroke="#004aad" strokeWidth="1.5" />
                  <polygon points="0,-16 5,0 0,-3 -5,0" fill="#004aad" />
                  <polygon points="0,16 5,0 0,3 -5,0" fill="#94a3b8" />
                  <text y="-18" textAnchor="middle" fontSize="9" fontWeight="700" fill="#004aad">N</text>
                </g>

                {/* Main Title */}
                <text x="560" y="54" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0d1b2e" letterSpacing="3">
                  {projectName.toUpperCase()} — INTERACTIVE MASTER PLAN
                </text>
                <text x="560" y="72" textAnchor="middle" fontSize="10" fill="#475569" letterSpacing="1.5">
                  KASMANDI KALAN, MALIHABAD, LUCKNOW · 18.5 ACRES · JILA PANCHAYAT APPROVED
                </text>

                {/* Block Backgrounds */}
                <rect x="74" y="94" width="462" height="226" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
                <text x="90" y="106" fontSize="9" fontWeight="700" fill="#004aad" letterSpacing="1.5">BLOCK A · PHASE I (40 FT ROAD)</text>

                <rect x="574" y="94" width="462" height="226" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
                <text x="590" y="106" fontSize="9" fontWeight="700" fill="#004aad" letterSpacing="1.5">BLOCK B · PHASE I (PARK ADJACENT)</text>

                <rect x="74" y="414" width="462" height="226" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
                <text x="90" y="426" fontSize="9" fontWeight="700" fill="#004aad" letterSpacing="1.5">BLOCK C · PHASE II (30 FT AVENUE)</text>

                <rect x="574" y="414" width="462" height="226" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
                <text x="590" y="426" fontSize="9" fontWeight="700" fill="#004aad" letterSpacing="1.5">BLOCK D · PHASE II (COMMERCIAL & VILLAS)</text>

                {/* Central 40 ft Spine Boulevard (Vertical) */}
                <rect x="536" y="88" width="38" height="585" fill="#cbd5e1" />
                <line x1="555" y1="95" x2="555" y2="665" stroke="#ffffff" strokeWidth="2" strokeDasharray="10 10" />
                <text x="555" y="370" textAnchor="middle" fontSize="8" fontWeight="700" fill="#334155" transform="rotate(-90 555 370)">
                  40 FT MAIN BOULEVARD
                </text>

                {/* Horizontal Central Park & Landscaped Promenade */}
                <rect x="74" y="330" width="452" height="72" rx="10" fill="#bbf7d0" stroke="#16a34a" strokeWidth="1.5" />
                <circle cx="140" cy="366" r="18" fill="#86efac" stroke="#15803d" strokeWidth="1" />
                <circle cx="460" cy="366" r="18" fill="#86efac" stroke="#15803d" strokeWidth="1" />
                <text x="300" y="362" textAnchor="middle" fontSize="11" fontWeight="700" fill="#14532d" letterSpacing="2">
                  CENTRAL LANDSCAPED PARK
                </text>
                <text x="300" y="378" textAnchor="middle" fontSize="9" fill="#166534">
                  Jogging Track · Kids Play Zone · Orchard Trees
                </text>

                {/* Club & Community Zone */}
                <rect x="584" y="330" width="452" height="72" rx="10" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.5" />
                <text x="810" y="362" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0c4a6e" letterSpacing="2">
                  CLUBHOUSE &amp; GREEN COURT
                </text>
                <text x="810" y="378" textAnchor="middle" fontSize="9" fill="#0369a1">
                  30 ft Internal Paved Ring Road · Solar LED Lighting
                </text>

                {/* Bottom Main Approach Highway (Hardoi Road NH-731) */}
                <rect x="24" y="648" width="1072" height="38" fill="#334155" />
                <line x1="34" y1="667" x2="1086" y2="667" stroke="#facc15" strokeWidth="2" strokeDasharray="16 12" />
                <text x="270" y="671" textAnchor="middle" fontSize="10" fontWeight="700" fill="#ffffff" letterSpacing="2">
                  ← TOWARDS HARDOI ROAD (NH-731) · 1.8 KM
                </text>
                <rect x="498" y="640" width="114" height="22" rx="4" fill="#004aad" />
                <text x="555" y="655" textAnchor="middle" fontSize="9" fontWeight="700" fill="#ffffff" letterSpacing="1">
                  MAIN ENTRY GATE
                </text>
                <text x="845" y="671" textAnchor="middle" fontSize="10" fontWeight="700" fill="#ffffff" letterSpacing="2">
                  TOWARDS LUCKNOW / DUBAGGA →
                </text>

                {/* Interactive Plot Polygons */}
                {plots.map((plot) => {
                  const meta = PLOT_STATUS_META[plot.status];
                  const isMatched = matchedIds.has(plot.id);
                  const isSelected = selectedPlot?.id === plot.id;
                  const isHovered = hoveredPlot?.id === plot.id;

                  return (
                    <g
                      key={plot.id}
                      onClick={() => setSelectedPlot(plot)}
                      onMouseEnter={() => setHoveredPlot(plot)}
                      onMouseLeave={() => setHoveredPlot((h) => (h?.id === plot.id ? null : h))}
                      style={{
                        cursor: "pointer",
                        opacity: isMatched ? 1 : 0.22,
                        transition: "opacity 180ms ease",
                      }}
                    >
                      <rect
                        x={plot.mapX}
                        y={plot.mapY}
                        width={plot.mapW}
                        height={plot.mapH}
                        rx="6"
                        fill={meta.fill}
                        stroke={isSelected ? "#004aad" : isHovered ? "#0d1b2e" : meta.stroke}
                        strokeWidth={isSelected ? 3 : isHovered ? 2.2 : 1.5}
                      />
                      {/* Color-coded circular status marker dot */}
                      <circle
                        cx={plot.mapX + 10}
                        cy={plot.mapY + 10}
                        r="4.5"
                        fill={meta.stroke}
                        stroke="#ffffff"
                        strokeWidth="1.2"
                      />
                      {plot.category === "corner" && (
                        <circle cx={plot.mapX + plot.mapW - 8} cy={plot.mapY + 8} r="3.5" fill="#004aad" />
                      )}
                      {plot.category === "commercial" && (
                        <rect x={plot.mapX + plot.mapW - 22} y={plot.mapY + 5} width="17" height="6" rx="2" fill="#7c3aed" />
                      )}
                      <text
                        x={plot.mapX + plot.mapW / 2}
                        y={plot.mapY + 21}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="700"
                        fill={meta.text}
                      >
                        {plot.plotCode}
                      </text>
                      <text
                        x={plot.mapX + plot.mapW / 2}
                        y={plot.mapY + 34}
                        textAnchor="middle"
                        fontSize="8.5"
                        fill={meta.text}
                        opacity={0.85}
                      >
                        {plot.sizeSqft} sqft
                      </text>
                      <text
                        x={plot.mapX + plot.mapW / 2}
                        y={plot.mapY + 46}
                        textAnchor="middle"
                        fontSize="8"
                        fontWeight="600"
                        fill={meta.text}
                      >
                        {formatINR(plot.totalPrice, true)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Hover Info Bar */}
            {hoveredPlot && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#0d1b2e] text-white px-4 py-2.5 text-xs">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-bold text-[#00BFFF]">{hoveredPlot.plotCode}</span>
                  <span>{hoveredPlot.blockName} · {hoveredPlot.phase}</span>
                  <span>{hoveredPlot.sizeSqft} sq ft ({hoveredPlot.dimensions})</span>
                  <span>{hoveredPlot.facing} Facing</span>
                  <span>₹{hoveredPlot.ratePerSqft.toLocaleString("en-IN")}/sq ft</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-white">{formatINR(hoveredPlot.totalPrice)}</span>
                  <span className="uppercase tracking-wider text-[10px] px-2 py-0.5 rounded-full bg-white/15">
                    {PLOT_STATUS_META[hoveredPlot.status].label}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Inventory Table View */
        <div className="bg-white rounded-2xl border border-black/8 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f4f7fc] border-b border-black/8 text-[10px] uppercase tracking-[0.15em] text-[#0d1b2e]/60">
                <tr>
                  <th className="px-4 py-3 font-semibold">Plot ID</th>
                  <th className="px-4 py-3 font-semibold">Block / Phase</th>
                  <th className="px-4 py-3 font-semibold">Type</th>
                  <th className="px-4 py-3 font-semibold">Size (sq ft)</th>
                  <th className="px-4 py-3 font-semibold">Dimensions</th>
                  <th className="px-4 py-3 font-semibold">Facing / Road</th>
                  <th className="px-4 py-3 font-semibold">Rate / sq ft</th>
                  <th className="px-4 py-3 font-semibold">Est. Total</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/6">
                {filteredPlots.map((plot) => (
                  <tr key={plot.id} className="hover:bg-[#f8faff] transition">
                    <td className="px-4 py-3 font-bold text-[#004aad]">{plot.plotCode}</td>
                    <td className="px-4 py-3 text-[#0d1b2e]/80">{plot.blockName} · {plot.phase}</td>
                    <td className="px-4 py-3 capitalize text-[#0d1b2e]/75">{plot.category.replace("_", " ")}</td>
                    <td className="px-4 py-3 font-semibold">{plot.sizeSqft.toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3 text-[#0d1b2e]/75">{plot.dimensions}</td>
                    <td className="px-4 py-3 text-[#0d1b2e]/75">{plot.facing} · {plot.roadWidthFt} ft</td>
                    <td className="px-4 py-3">₹{plot.ratePerSqft.toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3 font-bold text-[#0d1b2e]">{formatINR(plot.totalPrice)}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${PLOT_STATUS_META[plot.status].badge}`}>
                        {PLOT_STATUS_META[plot.status].label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setSelectedPlot(plot)}
                        className="px-3 py-1 rounded-full bg-[#004aad] text-white text-[11px] font-semibold hover:bg-[#003a8c] transition"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredPlots.length === 0 && (
                  <tr>
                    <td colSpan={10} className="px-4 py-10 text-center text-[#0d1b2e]/50">
                      No plots match your selected filters. Try clearing one or more filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Plot Detail & Live Price Calculator Drawer */}
      <AnimatePresence>
        {selectedPlot && selectedBreakdown && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[9980] bg-black/50 backdrop-blur-xs"
              onClick={() => setSelectedPlot(null)}
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="fixed top-0 right-0 bottom-0 z-[9981] w-full max-w-md bg-white shadow-2xl overflow-y-auto flex flex-col"
            >
              <div className="p-6 bg-[#071120] text-white flex items-start justify-between border-b border-white/10">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] uppercase tracking-[0.25em] text-[#00BFFF] font-bold">
                      {selectedPlot.blockName} · {selectedPlot.phase}
                    </span>
                  </div>
                  <h3 className="font-serif text-3xl font-semibold text-white">Plot {selectedPlot.plotCode}</h3>
                  <span
                    className={`inline-flex mt-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${PLOT_STATUS_META[selectedPlot.status].badge}`}
                  >
                    {PLOT_STATUS_META[selectedPlot.status].label}
                  </span>
                </div>
                <button
                  onClick={() => setSelectedPlot(null)}
                  className="p-2 rounded-full border border-white/25 text-white/85 hover:text-white hover:border-white transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-5 flex-1">
                {/* Key Plot Specs */}
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { icon: Maximize2, label: "Plot Size", value: `${selectedPlot.sizeSqft.toLocaleString("en-IN")} sq ft` },
                    { icon: Compass, label: "Dimensions", value: selectedPlot.dimensions },
                    { icon: Compass, label: "Facing", value: selectedPlot.facing },
                    { icon: Route, label: "Approach Road", value: `${selectedPlot.roadWidthFt} ft Wide` },
                  ].map((spec) => (
                    <div key={spec.label} className="rounded-xl bg-[#f4f7fc] border border-black/6 p-3">
                      <p className="text-[10px] uppercase tracking-wider text-[#0d1b2e]/50 font-semibold flex items-center gap-1">
                        <spec.icon className="w-3 h-3 text-[#004aad]" /> {spec.label}
                      </p>
                      <p className="text-sm font-bold text-[#0d1b2e] mt-1">{spec.value}</p>
                    </div>
                  ))}
                </div>

                {selectedPlot.notes && (
                  <p className="text-xs text-[#0d1b2e]/70 bg-blue-50/70 border border-blue-100 rounded-xl p-3 leading-relaxed">
                    {selectedPlot.notes}
                  </p>
                )}

                {/* Price Calculator Breakdown */}
                <div className="rounded-2xl border border-black/10 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#004aad] flex items-center gap-1.5">
                      <IndianRupee className="w-3.5 h-3.5" /> Exact Price Estimate
                    </p>
                    <div className="flex rounded-full bg-[#f4f7fc] p-0.5 text-[10px] font-semibold">
                      {(["male", "female", "joint"] as const).map((t) => (
                        <button
                          key={t}
                          onClick={() => setBuyerType(t)}
                          className={`px-2 py-0.5 rounded-full capitalize ${
                            buyerType === t ? "bg-[#004aad] text-white" : "text-[#0d1b2e]/60"
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#0d1b2e]/65">
                        Base ({selectedPlot.sizeSqft} × ₹{selectedPlot.ratePerSqft.toLocaleString("en-IN")})
                      </span>
                      <span className="font-semibold">{formatINR(selectedBreakdown.basePrice)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#0d1b2e]/65">PLC Charges ({selectedPlot.plcPercent}%)</span>
                      <span className="font-semibold">{formatINR(selectedBreakdown.plcAmount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#0d1b2e]/65">Development Charges</span>
                      <span className="font-semibold">{formatINR(selectedBreakdown.devCharges)}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-black/8 text-sm font-bold text-[#0d1b2e]">
                      <span>Plot Subtotal</span>
                      <span>{formatINR(selectedBreakdown.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-[#0d1b2e]/55">
                      <span>Est. UP Stamp Duty ({buyerType === "female" ? "6%" : buyerType === "joint" ? "6.5%" : "7%"}) + 1% Reg.</span>
                      <span>{formatINR(selectedBreakdown.stampDutyEst + selectedBreakdown.registryFeeEst)}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-dashed border-black/15 text-sm font-bold text-[#004aad]">
                      <span>Indicative All-In Total</span>
                      <span>{formatINR(selectedBreakdown.grandTotalEst)}</span>
                    </div>
                  </div>

                  <div className="rounded-lg bg-[#f4f7fc] px-3 py-2 text-[11px] text-[#0d1b2e]/70">
                    Indicative EMI (70% Loan @ 8.75%, 10 yrs):{" "}
                    <strong className="text-[#0d1b2e]">
                      {formatINR(calculateMonthlyEmi(selectedBreakdown.subtotal * 0.7, 8.75, 10))}/mo
                    </strong>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2.5">
                  {selectedPlot.status === "available" ? (
                    <button
                      onClick={() => {
                        const plot = selectedPlot;
                        setSelectedPlot(null);
                        onEnquirePlot?.(plot);
                      }}
                      className="w-full py-3.5 rounded-xl bg-[#004aad] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#003a8c] transition flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Request Hold / Enquire This Plot
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        const plot = selectedPlot;
                        setSelectedPlot(null);
                        onEnquirePlot?.(plot);
                      }}
                      className="w-full py-3.5 rounded-xl bg-[#0d1b2e] text-white text-xs font-bold uppercase tracking-wider hover:bg-black transition"
                    >
                      Get Similar Available Plots
                    </button>
                  )}

                  <div className="grid grid-cols-2 gap-2.5">
                    <Link
                      to="/kasmandi-kalan/site-visit"
                      search={{ plot: selectedPlot.plotCode } as never}
                      onClick={() => setSelectedPlot(null)}
                      className="py-3 rounded-xl border border-[#004aad] text-[#004aad] text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-blue-50 transition"
                    >
                      <Calendar className="w-3.5 h-3.5" /> Site Visit
                    </Link>
                    <a
                      href={buildWhatsAppLink(
                        whatsappNumber,
                        `Hi TrustOn Team, I am interested in Plot ${selectedPlot.plotCode} (${selectedPlot.sizeSqft} sq ft, ${selectedPlot.facing}) at ${projectName} priced at ${formatINR(selectedBreakdown.subtotal)}. Please share legal docs & availability.`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-3 rounded-xl bg-[#25D366] text-white text-xs font-bold flex items-center justify-center gap-1.5 hover:brightness-105 transition"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                    </a>
                  </div>
                </div>

                <p className="text-[10px] text-[#0d1b2e]/50 leading-relaxed">
                  *Selecting a plot submits a booking enquiry only. Actual allotment, payment verification, and legal
                  documentation are completed through our authorised team. Stamp duty, registration fees, and EMI
                  figures are indicative estimates for Uttar Pradesh.
                </p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
