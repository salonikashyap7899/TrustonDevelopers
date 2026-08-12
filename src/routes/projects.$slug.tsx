import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Reveal } from "@/components/Reveal";
import { PROJECTS, STATUS_COLOR } from "@/data/projects";
import { getPrimeEstatePhases } from "@/lib/content.functions";
import { usePageContent } from "@/hooks/usePageContent";
import type { Project } from "@/data/projects";

function exportProjectPDF(project: Project) {
  import("jspdf").then(({ jsPDF }) => {
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const pageW = doc.internal.pageSize.getWidth();
    const margin = 18;
    const contentW = pageW - margin * 2;
    let y = 0;

    // ── Header bar ──────────────────────────────────────────────────
    doc.setFillColor(4, 9, 15);
    doc.rect(0, 0, pageW, 38, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(255, 255, 255);
    doc.text("TRUSTON", margin, 20);
    doc.setFontSize(9);
    doc.setTextColor(0, 191, 255);
    doc.text("DEVELOPERS", margin + 37, 20);
    doc.setFontSize(8);
    doc.setTextColor(180, 180, 180);
    doc.text("PROJECT INFORMATION SHEET", pageW - margin, 20, { align: "right" });
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}`, pageW - margin, 27, { align: "right" });

    y = 50;

    // ── Project name & badge ─────────────────────────────────────────
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(15, 20, 30);
    doc.text(project.name, margin, y);
    y += 7;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(80, 80, 80);
    doc.text(`${project.city}, ${project.country}  ·  ${project.type}`, margin, y);
    y += 5;

    // status pill
    const sColor = project.status === "Ready to Move" ? [0, 170, 80] : project.status === "Under Construction" ? [212, 130, 0] : [0, 120, 200];
    doc.setFillColor(sColor[0], sColor[1], sColor[2]);
    doc.roundedRect(margin, y + 1, 38, 6, 2, 2, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(255, 255, 255);
    doc.text(project.status.toUpperCase(), margin + 19, y + 5, { align: "center" });
    y += 14;

    // ── Divider ──────────────────────────────────────────────────────
    doc.setDrawColor(220, 225, 235);
    doc.line(margin, y, pageW - margin, y);
    y += 8;

    // ── Key Specs (2-column grid) ────────────────────────────────────
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(0, 191, 255);
    doc.text("KEY SPECIFICATIONS", margin, y);
    y += 6;

    const specs = [
      ["Location", `${project.city}, ${project.country}`],
      ["Property Type", project.type],
      ["Status", project.status],
      ["Starting Price", project.startingPrice],
      ["Area Range", project.area],
      ["Total Units", project.units],
      ["Possession", project.possession],
    ];

    const colW = contentW / 2 - 4;
    specs.forEach(([label, value], i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const xPos = margin + col * (colW + 8);
      const yPos = y + row * 14;

      doc.setFillColor(245, 247, 252);
      doc.roundedRect(xPos, yPos, colW, 11, 1.5, 1.5, "F");
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.setTextColor(120, 130, 150);
      doc.text(label.toUpperCase(), xPos + 4, yPos + 4.5);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(20, 25, 40);
      doc.text(value, xPos + 4, yPos + 9);
    });

    y += Math.ceil(specs.length / 2) * 14 + 6;

    // ── Divider ──────────────────────────────────────────────────────
    doc.setDrawColor(220, 225, 235);
    doc.line(margin, y, pageW - margin, y);
    y += 8;

    // ── Overview ────────────────────────────────────────────────────
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(0, 191, 255);
    doc.text("PROJECT OVERVIEW", margin, y);
    y += 6;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(50, 55, 70);
    const lines = doc.splitTextToSize(project.overview, contentW);
    doc.text(lines, margin, y);
    y += lines.length * 5 + 6;

    // ── Highlights ──────────────────────────────────────────────────
    if (project.highlights.length > 0) {
      doc.setDrawColor(220, 225, 235);
      doc.line(margin, y, pageW - margin, y);
      y += 8;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(0, 191, 255);
      doc.text("KEY HIGHLIGHTS", margin, y);
      y += 6;

      const hlCols = 2;
      const hlColW = contentW / hlCols;
      project.highlights.forEach((h, i) => {
        const col = i % hlCols;
        const row = Math.floor(i / hlCols);
        const xPos = margin + col * hlColW;
        const yPos = y + row * 7;
        doc.setFillColor(0, 191, 255);
        doc.circle(xPos + 2, yPos - 1.5, 1.2, "F");
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(40, 45, 60);
        doc.text(h, xPos + 5.5, yPos);
      });
      y += Math.ceil(project.highlights.length / hlCols) * 7 + 6;
    }

    // ── Amenities ───────────────────────────────────────────────────
    if (project.amenities.length > 0) {
      doc.setDrawColor(220, 225, 235);
      doc.line(margin, y, pageW - margin, y);
      y += 8;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(0, 191, 255);
      doc.text("AMENITIES", margin, y);
      y += 6;

      const amCols = 3;
      const amColW = contentW / amCols;
      project.amenities.forEach((a, i) => {
        const col = i % amCols;
        const row = Math.floor(i / amCols);
        const xPos = margin + col * amColW;
        const yPos = y + row * 7;
        doc.setFillColor(0, 191, 255);
        doc.circle(xPos + 2, yPos - 1.5, 1.2, "F");
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.setTextColor(40, 45, 60);
        doc.text(a, xPos + 5.5, yPos);
      });
      y += Math.ceil(project.amenities.length / amCols) * 7 + 6;
    }

    // ── Footer ───────────────────────────────────────────────────────
    const footerY = doc.internal.pageSize.getHeight() - 16;
    doc.setFillColor(4, 9, 15);
    doc.rect(0, footerY - 4, pageW, 24, "F");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(120, 130, 150);
    doc.text("TrustOn Developers  ·  +91 96160-61166  ·  trustondevelopers01@gmail.com  ·  www.trustondevelopers.com", pageW / 2, footerY + 4, { align: "center" });

    doc.save(`${project.name.replace(/\s+/g, "_")}_TrustOn.pdf`);
  });
}

export const Route = createFileRoute("/projects/$slug")({
  head: ({ params }) => {
    const project = PROJECTS.find((p) => p.id === params.slug);
    return {
      meta: [
        { title: project ? `${project.name} — ${project.city} | TrustOn` : "Project — TrustOn" },
        { name: "description", content: project?.blurb ?? "TrustOn premium real estate development." },
      ],
    };
  },
  component: ProjectDetailPage,
});

const FALLBACK_PHASES = [
  {
    active: true,
    badge: "Now Available",
    num: "01",
    title: "Phase One",
    desc: "Ready for possession with complete plot demarcation, road leveling, and drainage planning. Buyers can begin construction immediately with Jila Panchayat approval in hand.",
    items: ["Fully demarcated plots", "Road leveling complete", "Drainage infrastructure ready", "Electricity & water connections live", "Clear title deeds available"],
  },
  {
    active: false,
    badge: "Coming Soon",
    num: "02",
    title: "Phase Two",
    desc: "In active development, expanding the colony with additional plots and enhanced amenities. Register interest now to secure priority booking at launch pricing.",
    items: ["Extended plot sizes available", "Landscaped green zones", "Enhanced security systems", "Community park & walkways", "Pre-booking open now"],
  },
];

const FALLBACK_LOCATIONS = [
  { num: "01", title: "Highway Connectivity", desc: "Direct access to the major highway ensures fast, smooth connectivity to central Lucknow and beyond — making daily commutes completely effortless." },
  { num: "02", title: "Metro Corridor", desc: "Close proximity to the metro corridor connects residents seamlessly to the city's commercial, educational, and healthcare districts." },
  { num: "03", title: "Green Surroundings", desc: "Enveloped by lush greenery — offering clean air and a peaceful environment away from urban congestion. A rare luxury in today's cities." },
  { num: "04", title: "Growth Corridor", desc: "Located in a rapidly developing zone with rising infrastructure investment and proven land appreciation trends — your wealth grows alongside the city." },
];

const FALLBACK_REASONS = [
  { num: "01", title: "High Growth Location", desc: "Situated in Lucknow's rapidly expanding development corridor, Prime Estate benefits from strong land appreciation driven by proximity to highways and the metro." },
  { num: "02", title: "Transparent Documentation", desc: "Clear title deeds, Jila Panchayat approval, and no hidden charges — every document provided upfront. Zero ambiguity at every stage of the transaction." },
  { num: "03", title: "Planned Infrastructure", desc: "Wide roads, drainage, water, and electricity — developed in phases for consistent quality. Master-planned for long-term livability and value appreciation." },
  { num: "04", title: "Build on Your Own Terms", desc: "With full construction approval, you design and build exactly as you envision. No forced packages, no builder lock-ins — your land, your freedom, your timeline." },
  { num: "05", title: "Strong Investment Potential", desc: "Highway and metro proximity make Prime Estate a smart long-term investment with high resale value. Both hold-and-appreciate and build-immediately strategies are fully supported." },
];

const FALLBACK_FAQS = [
  { q: "Are the plots in Prime Estate legally approved?", a: "Yes — all plots are Jila Panchayat approved with clear title deeds and proper documentation. Every stage is handled with complete transparency. No hidden conditions, no fine print." },
  { q: "Can I get construction approval to build my home?", a: "Yes. With proper construction approval, you can design and build exactly as you envision. TrustOn also offers in-house architecture and construction services if you'd like guidance through the process." },
  { q: "What is the starting price of plots?", a: "Plots start from ₹12 Lakhs+ depending on size and phase. Pricing is fully transparent with no hidden costs. Contact our team for current availability and the latest pricing sheet." },
  { q: "Is Phase 2 available for booking now?", a: "Phase 2 is in active development. Early buyers can register interest now to secure priority booking at launch pricing — locking in below-market rates before the public announcement." },
  { q: "How well connected is Prime Estate to Lucknow?", a: "Prime Estate at Dubagga offers direct highway connectivity and close proximity to the metro corridor — ensuring seamless access to central Lucknow, airports, schools, and commercial hubs." },
];

function PrimeEstateExtra() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const fetchPhases = useServerFn(getPrimeEstatePhases);
  const [phases, setPhases] = useState(FALLBACK_PHASES);

  useEffect(() => {
    fetchPhases().then((data) => {
      if (data?.phases && data.phases.length > 0) setPhases(data.phases);
    }).catch(() => {});
  }, []);

  const quoteC = usePageContent("prime_estate.quote", {
    quote: "We don't merely sell plots — we help you make one of the most significant decisions of your life.",
    attribution: "— Truston Developers, Lucknow",
  });

  const locationC = usePageContent("prime_estate.location_advantage", {
    eyebrow: "Location Advantage",
    heading: "Well Connected to",
    heading_em: "Every Corner of Lucknow",
    locations: FALLBACK_LOCATIONS,
  });

  const whyC = usePageContent("prime_estate.why", {
    eyebrow: "Why Prime Estate",
    heading: "Invest with",
    heading_em: "Clarity & Confidence",
    reasons: FALLBACK_REASONS,
  });

  const faqC = usePageContent("prime_estate.faq", {
    eyebrow: "Frequently Asked",
    heading: "Common Questions About",
    heading_em: "Prime Estate",
    faqs: FALLBACK_FAQS,
  });

  const primeCta = usePageContent("prime_estate.prime_cta", {
    eyebrow: "47 Plots Still Available · Prime Estate · Dubagga, Lucknow",
    title: "Ready to Claim",
    title_em: "Plot?",
    subtitle: "Prices starting at ₹12 Lakhs. Talk to our team today — no obligations, just complete clarity about your investment.",
    phone: "+91 96160-61166",
    email: "trustondevelopers01@gmail.com",
  });

  const locations = Array.isArray(locationC.locations) ? (locationC.locations as {num:string;title:string;desc:string}[]) : FALLBACK_LOCATIONS;
  const reasons = Array.isArray(whyC.reasons) ? (whyC.reasons as {num:string;title:string;desc:string}[]) : FALLBACK_REASONS;
  const faqs = Array.isArray(faqC.faqs) ? (faqC.faqs as {q:string;a:string}[]) : FALLBACK_FAQS;

  return (
    <>
      {/* ── PHOTO BREAK ── */}
      <div className="relative overflow-hidden" style={{ height: "60vh" }}>
        <div
          className="absolute inset-0 transition-transform duration-[10s] hover:scale-105"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=2053&auto=format&fit=crop')",
            backgroundSize: "cover",
            backgroundPosition: "center 30%",
            filter: "brightness(0.65)",
          }}
        />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(4,9,15,0.75) 0%, transparent 55%)" }} />
        <div className="absolute bottom-12 left-6 md:left-16 right-6 md:right-16">
          <p className="font-serif italic text-white leading-relaxed" style={{ fontSize: "clamp(1.3rem,2.4vw,1.9rem)", maxWidth: "600px" }}>
            <span className="text-[#00BFFF]">"</span>{String(quoteC.quote || "We don't merely sell plots — we help you make one of the most significant decisions of your life.")}<span className="text-[#00BFFF]">"</span>
          </p>
          <p className="mt-4 text-[11px] tracking-[0.2em] uppercase text-white/40 font-semibold">{String(quoteC.attribution || "— Truston Developers, Lucknow")}</p>
        </div>
      </div>

      {/* ── LOCATION ADVANTAGE ── */}
      <section className="py-20 px-6 md:px-16 border-b border-black/6">
        <div className="max-w-[1180px] mx-auto">
          <Reveal>
            <p className="text-[#004aad] text-[11px] font-bold tracking-[0.25em] uppercase mb-3 flex items-center gap-3">
              <span className="w-6 h-px bg-[#004aad]" /> {String(locationC.eyebrow || "Location Advantage")}
            </p>
            <h2 className="font-serif text-[clamp(26px,3.4vw,36px)] font-semibold text-[#0d1b2e] mb-10">
              {String(locationC.heading || "Well Connected to")} <em className="italic text-[#004aad]">{String(locationC.heading_em || "Every Corner of Lucknow")}</em>
            </h2>
          </Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-black/6 border border-black/6 rounded-2xl overflow-hidden">
            {locations.map((loc, i) => (
              <Reveal key={loc.num} delay={i * 0.07}>
                <div className="bg-[#f0f5fb] hover:bg-white transition-colors duration-300 p-8">
                  <p className="font-serif italic text-[#004aad]/50 text-sm mb-4 tracking-wider">{loc.num}</p>
                  <h3 className="font-serif text-xl font-semibold text-[#0d1b2e] mb-3">{loc.title}</h3>
                  <p className="text-[13.5px] text-[#0d1b2e]/60 leading-[1.7]">{loc.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── DEVELOPMENT PHASES ── */}
      <section className="py-20 px-6 md:px-16 border-b border-black/6 bg-white">
        <div className="max-w-[1180px] mx-auto">
          <Reveal>
            <p className="text-[#004aad] text-[11px] font-bold tracking-[0.25em] uppercase mb-3 flex items-center gap-3">
              <span className="w-6 h-px bg-[#004aad]" /> Development Phases
            </p>
            <h2 className="font-serif text-[clamp(26px,3.4vw,36px)] font-semibold text-[#0d1b2e] mb-10">
              Structured in <em className="italic text-[#004aad]">Two Phases</em>
            </h2>
          </Reveal>
          <div className="grid md:grid-cols-2 gap-7">
            {phases.map((ph, i) => (
              <Reveal key={ph.num} delay={i * 0.1}>
                <div
                  className="rounded-2xl p-8 border relative overflow-hidden"
                  style={{
                    borderColor: ph.active ? "rgba(0,74,173,0.35)" : "rgba(0,0,0,0.08)",
                    background: ph.active ? "rgba(0,74,173,0.04)" : "#f4f7fc",
                  }}
                >
                  <p
                    className="absolute top-6 right-6 font-serif text-[6rem] font-semibold leading-none select-none pointer-events-none"
                    style={{ color: ph.active ? "rgba(0,74,173,0.06)" : "rgba(0,0,0,0.04)" }}
                  >
                    {ph.num}
                  </p>
                  <span
                    className="inline-block text-[10px] font-bold tracking-[0.18em] uppercase px-3 py-1.5 rounded-full mb-5"
                    style={
                      ph.active
                        ? { background: "rgba(0,74,173,0.12)", color: "#004aad" }
                        : { background: "rgba(0,0,0,0.06)", color: "rgba(13,27,46,0.6)" }
                    }
                  >
                    {ph.badge}
                  </span>
                  <h3 className="font-serif text-2xl font-semibold text-[#0d1b2e] mb-3">{ph.title}</h3>
                  <p className="text-[13.5px] text-[#0d1b2e]/60 leading-[1.7] mb-6">{ph.desc}</p>
                  <ul className="space-y-2.5">
                    {ph.items.map((item) => (
                      <li key={item} className="flex items-center gap-3 text-[13px] text-[#0d1b2e]/60">
                        <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: ph.active ? "#004aad" : "rgba(0,0,0,0.25)" }} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHY PRIME ESTATE ── */}
      <section className="py-20 px-6 md:px-16 border-b border-black/6 bg-[#f4f7fc]">
        <div className="max-w-[1180px] mx-auto">
          <Reveal>
            <p className="text-[#004aad] text-[11px] font-bold tracking-[0.25em] uppercase mb-3 flex items-center gap-3">
              <span className="w-6 h-px bg-[#004aad]" /> {String(whyC.eyebrow || "Why Prime Estate")}
            </p>
            <h2 className="font-serif text-[clamp(26px,3.4vw,36px)] font-semibold text-[#0d1b2e] mb-10">
              {String(whyC.heading || "Invest with")} <em className="italic text-[#004aad]">{String(whyC.heading_em || "Clarity & Confidence")}</em>
            </h2>
          </Reveal>
          <div className="divide-y divide-black/6 border-y border-black/6">
            {reasons.map((r, i) => (
              <Reveal key={r.num} delay={i * 0.06}>
                <div className="grid grid-cols-[4rem_1fr] gap-8 py-8 items-start group hover:pl-2 transition-all duration-300">
                  <p className="font-serif italic text-[2.2rem] text-[#004aad]/30 leading-none text-right pt-1 group-hover:text-[#004aad]/60 transition-colors">{r.num}</p>
                  <div>
                    <h3 className="font-serif text-[1.25rem] font-semibold text-[#0d1b2e] mb-2">{r.title}</h3>
                    <p className="text-[13.5px] text-[#0d1b2e]/60 leading-[1.7]">{r.desc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="py-20 px-6 md:px-16 border-b border-black/6 bg-white">
        <div className="max-w-[1180px] mx-auto">
          <Reveal>
            <p className="text-[#004aad] text-[11px] font-bold tracking-[0.25em] uppercase mb-3 flex items-center gap-3">
              <span className="w-6 h-px bg-[#004aad]" /> {String(faqC.eyebrow || "Frequently Asked")}
            </p>
            <h2 className="font-serif text-[clamp(26px,3.4vw,36px)] font-semibold text-[#0d1b2e] mb-10">
              {String(faqC.heading || "Common Questions About")} <em className="italic text-[#004aad]">{String(faqC.heading_em || "Prime Estate")}</em>
            </h2>
          </Reveal>
          <div className="divide-y divide-black/6 border-y border-black/6">
            {faqs.map((faq, i) => (
              <div key={i}>
                <button
                  className="w-full flex items-center justify-between gap-6 py-6 text-left"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  <span className="font-serif text-[1.05rem] font-medium text-[#0d1b2e] leading-snug">{faq.q}</span>
                  <span
                    className="w-7 h-7 rounded-full border flex items-center justify-center shrink-0 text-lg font-light transition-all duration-300"
                    style={{
                      borderColor: openFaq === i ? "#004aad" : "rgba(0,0,0,0.15)",
                      color: openFaq === i ? "#004aad" : "rgba(13,27,46,0.4)",
                      background: openFaq === i ? "rgba(0,74,173,0.08)" : "transparent",
                      transform: openFaq === i ? "rotate(45deg)" : "none",
                    }}
                  >
                    +
                  </span>
                </button>
                <div
                  className="overflow-hidden transition-all duration-400"
                  style={{ maxHeight: openFaq === i ? "200px" : "0px" }}
                >
                  <p className="pb-6 text-[13.5px] text-[#0d1b2e]/60 leading-[1.9]">{faq.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRIME ESTATE CTA ── */}
      <section
        className="py-24 px-6 md:px-16 text-center relative overflow-hidden"
        style={{ background: "#f0f5fb" }}
      >
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=2070&auto=format&fit=crop')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(0,74,173,0.1) 0%, transparent 70%)" }}
        />
        <div className="relative z-10 max-w-2xl mx-auto">
          <p className="text-[#004aad] text-[10px] font-bold tracking-[0.3em] uppercase mb-5">{String(primeCta.eyebrow || "47 Plots Still Available · Prime Estate · Dubagga, Lucknow")}</p>
          <h2 className="font-serif text-[clamp(2.2rem,4.5vw,3.6rem)] font-semibold text-[#0d1b2e] leading-[1.1] mb-4">
            {String(primeCta.title || "Ready to Claim")}<br />Your <em className="italic text-[#004aad]">{String(primeCta.title_em || "Plot?")}</em>
          </h2>
          <p className="text-[#0d1b2e]/60 text-[15px] leading-[1.8] mb-10">
            {String(primeCta.subtitle || "Prices starting at ₹12 Lakhs. Talk to our team today — no obligations, just complete clarity about your investment.")}
          </p>
          <div className="flex justify-center gap-4 flex-wrap">
            <a
              href={`tel:${String(primeCta.phone || "+919616061166").replace(/\s/g, "")}`}
              className="px-8 py-3.5 text-[12px] font-bold tracking-[0.1em] uppercase transition-all duration-200 hover:bg-[#003a8a] hover:scale-105 rounded-full"
              style={{ background: "#004aad", color: "#ffffff" }}
            >
              {String(primeCta.phone || "+91 96160-61166")}
            </a>
            <a
              href={`mailto:${String(primeCta.email || "trustondevelopers01@gmail.com")}`}
              className="px-8 py-3.5 text-[12px] font-bold tracking-[0.1em] uppercase border border-[#004aad]/25 text-[#0d1b2e]/60 hover:border-[#004aad] hover:text-[#004aad] transition-all duration-200 rounded-full bg-white/50"
            >
              Email Us
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

function ProjectDetailPage() {
  const { slug } = Route.useParams();
  const projectsC = usePageContent("home.projects", { items: [] });
  const baseProject = PROJECTS.find((p) => p.id === slug);
  const cmsProject = Array.isArray(projectsC.items)
    ? projectsC.items.find((item) => item && typeof item === "object" && ((item as { slug?: string }).slug === slug || (item as { id?: string }).id === slug)) as {
        name?: string; status?: string; location?: string; total_plots?: string; starting_price?: string; image_url?: string;
      } | undefined
    : undefined;
  const locationParts = String(cmsProject?.location || "").split(",").map((part) => part.trim()).filter(Boolean);
  const project = baseProject && cmsProject ? {
    ...baseProject,
    name: cmsProject.name || baseProject.name,
    city: locationParts[0] || baseProject.city,
    status: cmsProject.status === "Ready to Move" || cmsProject.status === "Upcoming" || cmsProject.status === "Under Construction" ? cmsProject.status : baseProject.status,
    startingPrice: cmsProject.starting_price || baseProject.startingPrice,
    stat: cmsProject.starting_price || baseProject.stat,
    units: cmsProject.total_plots || baseProject.units,
    image: cmsProject.image_url || baseProject.image,
  } : baseProject;
  const [activeImage, setActiveImage] = useState(0);
  const [formData, setFormData] = useState({ name: "", phone: "", message: "" });

  if (!project) {
    return (
      <div className="min-h-screen bg-[#04090f] flex items-center justify-center" style={{ paddingTop: "140px" }}>
        <div className="text-center">
          <p className="font-serif italic text-6xl text-[#00BFFF] mb-4">404</p>
          <h1 className="font-serif text-3xl text-white mb-4">Project not found</h1>
          <Link to="/project" className="text-[#00BFFF] text-sm uppercase tracking-widest hover:opacity-70 transition-opacity">
            ← Back to all projects
          </Link>
        </div>
      </div>
    );
  }

  const statusColor = STATUS_COLOR[project.status] || "#00BFFF";
  const isPrimeEstate = slug === "prime-estate";

  const specs = [
    ["Location", `${project.flag} ${project.city}, ${project.country}`],
    ["Type", project.type],
    ["Status", project.status],
    ["Starting Price", project.startingPrice],
    ["Area Range", project.area],
    ["Total Units", project.units],
    ["Possession", project.possession],
    ...(isPrimeEstate ? [["Approval", "Jila Panchayat ✓"]] : []),
  ];

  return (
    <div className="bg-background text-[#0d1b2e] overflow-x-hidden">

      {/* ── HERO ── */}
      <section className="relative h-[85vh] min-h-[520px] overflow-hidden text-white">
        <img
          src={project.image}
          alt={project.name}
          className="w-full h-full object-cover"
          style={{ filter: "brightness(0.5) saturate(0.8)" }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d1b2e] via-[#0d1b2e]/30 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0d1b2e]/60 via-transparent to-transparent" />

        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] pointer-events-none opacity-40"
          style={{ background: "radial-gradient(circle, rgba(0,74,173,0.12) 0%, transparent 70%)" }}
        />

        <div className="absolute bottom-12 left-6 md:left-16 right-6 md:right-16">
          <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}>
            <Link
              to="/project"
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-white/40 hover:text-[#00BFFF] transition-colors mb-5 font-semibold"
            >
              ← All Projects
            </Link>
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span
                className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.1em] uppercase px-3 py-1.5 rounded-full border"
                style={{ borderColor: `${statusColor}55`, color: statusColor, background: `${statusColor}18` }}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: statusColor }} />
                {project.status}
              </span>
              <span className="text-[11px] font-bold tracking-[0.1em] uppercase px-3 py-1.5 rounded-full border border-white/15 text-white/45">
                {project.type}
              </span>
              {isPrimeEstate && (
                <span className="text-[11px] font-bold tracking-[0.1em] uppercase px-3 py-1.5 rounded-full border border-[#00BFFF]/30 text-[#00BFFF]/70 bg-[#00BFFF]/05">
                  Now Selling — Phase 1 &amp; 2
                </span>
              )}
            </div>
            {isPrimeEstate && (
              <p className="text-white/35 text-[11px] uppercase tracking-[0.18em] font-semibold mb-2">
                Flagship Project · Dubagga, Lucknow
              </p>
            )}
            <h1 className="font-serif text-[clamp(36px,5.5vw,72px)] font-semibold text-white leading-[1.0] tracking-tight mb-4">
              {project.name}
            </h1>
            <p className="text-white/55 text-base md:text-lg max-w-xl leading-relaxed">
              {project.flag} {project.city}, {project.country} · {project.startingPrice}
            </p>
          </motion.div>
        </div>
      </section>

      {/* ── OVERVIEW + SPECS ── */}
      <section className="py-20 px-6 md:px-16 border-b border-black/6 bg-white">
        <div className="max-w-[1180px] mx-auto grid lg:grid-cols-[1.3fr_1fr] gap-16 items-start">
          <Reveal>
            <p className="text-[#004aad] text-[11px] font-bold tracking-[0.25em] uppercase mb-4 flex items-center gap-3">
              <span className="w-6 h-px bg-[#004aad]" /> Project Overview
            </p>
            <h2 className="font-serif text-3xl md:text-4xl text-[#0d1b2e] leading-tight mb-6">
              About <em className="italic text-[#004aad]">{project.name}</em>
            </h2>
            <p className="text-[#0d1b2e]/70 text-base leading-[1.9] mb-8 font-light">{project.overview}</p>
            {isPrimeEstate && (
              <div
                className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.12em] uppercase px-4 py-2 mb-6"
                style={{ background: "rgba(0,74,173,0.08)", color: "#004aad", border: "1px solid rgba(0,74,173,0.2)" }}
              >
                ✓ &nbsp; Jila Panchayat Approved · Clear Title Deeds
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              {project.highlights.map((h) => (
                <div key={h} className="flex items-center gap-3 text-[#0d1b2e]/60 text-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#004aad]/70 shrink-0" />
                  {h}
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="border border-black/6 rounded-2xl overflow-hidden">
              {specs.map(([k, v], i) => (
                <div
                  key={k}
                  className={`flex items-center px-6 py-4 border-b border-black/5 last:border-b-0 ${i % 2 === 0 ? "bg-[#f4f7fc]" : "bg-white"}`}
                >
                  <span className="text-[#0d1b2e]/50 text-[10px] uppercase tracking-[0.15em] font-bold w-36 shrink-0">{k}</span>
                  <span
                    className="text-sm font-light"
                    style={
                      k === "Status"
                        ? { color: statusColor }
                        : k === "Approval"
                        ? { color: "#004aad" }
                        : { color: "rgba(13,27,46,0.8)" }
                    }
                  >
                    {v}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <a
                href="tel:+919616061166"
                className="flex-1 text-center py-3.5 rounded-full text-[12px] font-bold tracking-[0.1em] uppercase transition-all duration-300 hover:scale-105"
                style={{ background: "#004aad", color: "#ffffff" }}
              >
                Book a Site Visit
              </a>
              <a
                href="#enquire"
                className="flex-1 text-center py-3.5 rounded-full text-[12px] font-bold tracking-[0.1em] uppercase border border-black/15 text-[#0d1b2e]/70 hover:border-[#004aad]/50 hover:text-[#004aad] transition-all duration-300"
              >
                Enquire Now
              </a>
            </div>

            <button
              onClick={() => exportProjectPDF(project)}
              className="mt-3 w-full flex items-center justify-center gap-2 py-3 rounded-full text-[11px] font-bold tracking-[0.12em] uppercase border border-black/10 text-[#0d1b2e]/50 hover:border-[#004aad]/40 hover:text-[#004aad]/80 transition-all duration-300 group"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="group-hover:translate-y-0.5 transition-transform">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="7 10 12 15 17 10"/>
                <line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
              Export Project Details as PDF
            </button>
          </Reveal>
        </div>
      </section>

      {/* ── GALLERY ── */}
      <section className="py-20 px-6 md:px-16 border-b border-black/6 bg-[#f0f5fb]">
        <div className="max-w-[1180px] mx-auto">
          <Reveal>
            <p className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#0d1b2e]/50 mb-3">Project Gallery</p>
            <h2 className="font-serif text-[clamp(26px,3.4vw,36px)] font-semibold text-[#0d1b2e] mb-10">
              Inside <em className="italic text-[#004aad]">{project.name}</em>
            </h2>
          </Reveal>

          <Reveal>
            <div className="relative rounded-2xl overflow-hidden aspect-[16/7] mb-4 border border-black/6 group cursor-pointer">
              <img
                src={project.gallery[activeImage]}
                alt={`${project.name} gallery`}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                style={{ filter: "brightness(0.9)" }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0d1b2e]/50 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-5 left-5 text-[11px] uppercase tracking-[0.2em] text-white/80 font-semibold">
                {activeImage + 1} / {project.gallery.length}
              </div>
            </div>
          </Reveal>

          <div className="grid grid-cols-6 gap-2">
            {project.gallery.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImage(i)}
                className={`relative rounded-lg overflow-hidden aspect-square border-2 transition-all duration-200 ${
                  activeImage === i ? "border-[#004aad]" : "border-transparent hover:border-black/20"
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" style={{ filter: "brightness(0.9)" }} />
                {activeImage === i && (
                  <div className="absolute inset-0 bg-[#004aad]/15" />
                )}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── AMENITIES ── */}
      <section className="py-20 px-6 md:px-16 border-b border-black/6 bg-white">
        <div className="max-w-[1180px] mx-auto">
          <Reveal>
            <p className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#0d1b2e]/50 mb-3">Amenities</p>
            <h2 className="font-serif text-[clamp(26px,3.4vw,36px)] font-semibold text-[#0d1b2e] mb-10">
              Everything <em className="italic text-[#004aad]">Included</em>
            </h2>
          </Reveal>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-px bg-black/6 border border-black/6 rounded-2xl overflow-hidden">
            {project.amenities.map((a, i) => (
              <Reveal key={a} delay={i * 0.06}>
                <div className="bg-[#f0f5fb] hover:bg-white transition-colors duration-300 p-8 flex items-center gap-5 group cursor-pointer">
                  <span
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[#004aad] shrink-0 border border-[#004aad]/20 group-hover:border-[#004aad]/60 transition-colors"
                    style={{ background: "rgba(0,74,173,0.08)" }}
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  <p className="text-[12px] uppercase tracking-[0.15em] text-[#0d1b2e]/70 font-medium group-hover:text-[#004aad] transition-colors duration-300">
                    {a}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRIME ESTATE EXTRA SECTIONS ── */}
      {isPrimeEstate && <PrimeEstateExtra />}

      {/* ── ENQUIRY CTA ── */}
      <section className="py-20 px-6 md:px-16 bg-[#f0f5fb] relative overflow-hidden" id="enquire">
        <div
          className="absolute bottom-[-160px] right-[-100px] w-[420px] h-[420px] pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(0,74,173,0.1) 0%, rgba(0,74,173,0) 70%)" }}
        />
        <div className="max-w-[1180px] mx-auto grid md:grid-cols-[1.1fr_0.9fr] gap-12 items-center relative">
          <Reveal>
            <p className="text-[#004aad] text-[11px] font-bold tracking-[0.25em] uppercase mb-4 flex items-center gap-3">
              <span className="w-6 h-px bg-[#004aad]" /> Reserve Your Unit
            </p>
            <h2 className="font-serif text-[clamp(28px,3.6vw,40px)] font-semibold text-[#0d1b2e] leading-[1.15]">
              Interested in <em className="italic text-[#004aad]">{project.name}?</em>
            </h2>
            <p className="mt-4 text-[#0d1b2e]/60 text-[15px] leading-relaxed max-w-[440px]">
              Leave your details and our team will get back to you within 24 hours with full pricing, availability, and documentation.
            </p>
            <div className="mt-8 flex items-center gap-4">
              <a href="tel:+919616061166" className="text-[#004aad] text-sm font-semibold hover:opacity-70 transition-opacity">
                +91 96160-61166
              </a>
              <span className="text-[#0d1b2e]/30">·</span>
              <span className="text-[#0d1b2e]/60 text-sm">info@trustonadvertising.com</span>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <form
              className="bg-white border border-black/6 rounded-2xl p-7 shadow-sm"
              onSubmit={(e) => {
                e.preventDefault();
                alert("Thanks — our team will be in touch within 24 hours.");
              }}
            >
              <p className="text-[#0d1b2e]/60 text-xs uppercase tracking-widest mb-5 font-bold">Enquiry for: <span className="text-[#004aad]">{project.name}</span></p>
              <div className="mb-4">
                <label className="block text-[11px] font-bold tracking-[0.08em] uppercase text-[#0d1b2e]/50 mb-2">Full Name</label>
                <input
                  type="text"
                  placeholder="Your name"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData((f) => ({ ...f, name: e.target.value }))}
                  className="w-full bg-[#f4f7fc] border border-black/6 rounded-lg px-3.5 py-3 text-[#0d1b2e] text-sm placeholder:text-[#0d1b2e]/40 focus:outline-none focus:border-[#004aad]/50 transition-colors"
                />
              </div>
              <div className="mb-4">
                <label className="block text-[11px] font-bold tracking-[0.08em] uppercase text-[#0d1b2e]/50 mb-2">Phone Number</label>
                <input
                  type="tel"
                  placeholder="+91 00000 00000"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData((f) => ({ ...f, phone: e.target.value }))}
                  className="w-full bg-[#f4f7fc] border border-black/6 rounded-lg px-3.5 py-3 text-[#0d1b2e] text-sm placeholder:text-[#0d1b2e]/40 focus:outline-none focus:border-[#004aad]/50 transition-colors"
                />
              </div>
              <div className="mb-5">
                <label className="block text-[11px] font-bold tracking-[0.08em] uppercase text-[#0d1b2e]/50 mb-2">Message (Optional)</label>
                <textarea
                  placeholder="Any specific questions or requirements..."
                  rows={3}
                  value={formData.message}
                  onChange={(e) => setFormData((f) => ({ ...f, message: e.target.value }))}
                  className="w-full bg-[#f4f7fc] border border-black/6 rounded-lg px-3.5 py-3 text-[#0d1b2e] text-sm placeholder:text-[#0d1b2e]/40 focus:outline-none focus:border-[#004aad]/50 transition-colors resize-none"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3.5 rounded-full text-[12px] font-bold tracking-[0.1em] uppercase transition-opacity duration-200 hover:bg-[#003a8a] bg-[#004aad] text-white"
              >
                Send Enquiry
              </button>
            </form>
          </Reveal>
        </div>
      </section>

      {/* ── More Projects ── */}
      <section className="py-16 px-6 md:px-16 border-t border-black/6 bg-white">
        <div className="max-w-[1180px] mx-auto flex items-center justify-between flex-wrap gap-6">
          <div>
            <p className="text-[#0d1b2e]/50 text-[11px] uppercase tracking-[0.2em] font-bold mb-1">Explore More</p>
            <p className="font-serif text-xl text-[#0d1b2e]">Browse the full TrustOn portfolio</p>
          </div>
          <Link
            to="/project"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full border border-black/15 text-[#0d1b2e]/60 text-[12px] uppercase tracking-[0.1em] font-semibold hover:border-[#004aad]/50 hover:text-[#004aad] transition-all duration-300"
          >
            View All Projects →
          </Link>
        </div>
      </section>

    </div>
  );
}
