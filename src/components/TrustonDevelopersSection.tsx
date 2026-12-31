"use client";

import { motion } from "framer-motion";
import { Reveal } from "./Reveal";
import { Section3DBackground } from "./Section3DBackground";
import { Link } from "@tanstack/react-router";
import { SwipeReveal } from "./TextReveal";
import { usePageContent } from "@/hooks/usePageContent";
import { openConsultationModal } from "./ConsultationModal";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export function TrustonWhoWeAreSection() {
  const pillars = [
    {
      num: "01",
      name: "Transparent Documentation",
      desc: "Clear title deeds, Jila Panchayat approvals, and zero hidden conditions at every stage of the transaction.",
    },
    {
      num: "02",
      name: "High-Growth Locations",
      desc: "Projects placed in proven growth corridors with verified infrastructure readiness and long-term appreciation potential.",
    },
    {
      num: "03",
      name: "End-to-End Partnership",
      desc: "From plot acquisition to construction and architectural design — one trusted team, start to finish.",
    },
  ];

  const stats = [
    { num: "120", sup: "+", label: "Total Plots" },
    { num: "47", sup: "", label: "Still Available" },
    { num: "₹12", sup: "L+", label: "Starting Price" },
  ];

  return (
    <section className="relative overflow-hidden bg-[#060c16]">
      <Section3DBackground opacity={0.12} />
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-16 md:py-24 relative z-10">
        <Reveal>
          <p className="text-[10px] md:text-xs font-bold uppercase tracking-[0.3em] text-[#00BFFF] mb-4 flex items-center gap-3">
            <span className="w-8 h-px bg-[#00BFFF]" />
            Who We Are
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <h2 className="font-serif text-4xl md:text-6xl font-light leading-tight mb-12 text-white">
            Shaping <em className="text-[#00BFFF] italic">Legacies</em>
            <br />
            in Lucknow
          </h2>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
          <div>
            <Reveal delay={0.2}>
              <p className="text-base md:text-lg text-white/65 leading-relaxed mb-6 font-light">
                Truston Developers is a Lucknow-based property development company built on a single
                founding principle — that buying land should be simple, transparent, and deeply
                empowering for the buyer.
              </p>
              <p className="text-base md:text-lg text-white/65 leading-relaxed mb-10 font-light">
                We don&apos;t merely sell plots; we help you make one of the most significant
                decisions of your life with complete clarity, verified documentation, and a team
                that stands behind every commitment.
              </p>
            </Reveal>

            <div className="space-y-0">
              {pillars.map((pillar, idx) => (
                <Reveal key={pillar.num} delay={0.2 + idx * 0.1}>
                  <div
                    className={`flex items-start gap-4 py-6 ${idx === 0 ? "border-t" : ""} border-b border-white/10`}
                  >
                    <span className="font-serif text-2xl font-light text-[#00BFFF] w-10 flex-shrink-0">
                      {pillar.num}
                    </span>
                    <div>
                      <h3 className="text-sm md:text-base font-medium text-white mb-1 tracking-wide">
                        {pillar.name}
                      </h3>
                      <p className="text-sm text-white/50 leading-relaxed">{pillar.desc}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <Reveal delay={0.3}>
            <div className="relative">
              <div className="aspect-[4/5] bg-gradient-to-br from-[#0d1e30] to-[#070d18] rounded-lg overflow-hidden relative border border-white/5">
                <div
                  className="absolute inset-0"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(45deg, transparent, transparent 40px, rgba(0,191,255,0.04) 40px, rgba(0,191,255,0.04) 41px)",
                  }}
                />
                <div className="absolute top-6 left-6 bg-[#004aad] text-white px-4 py-2 text-[10px] uppercase tracking-[0.15em] font-medium rounded">
                  Prime Estate · 2025
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-[#070d18]/90 to-transparent">
                  <p className="font-serif text-xl md:text-2xl font-light italic text-white/80 leading-relaxed">
                    &quot;We build the foundation.
                    <br />
                    You build the dream.&quot;
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.4}>
          <div className="grid grid-cols-3 gap-px bg-white/5 mt-16">
            {stats.map((stat) => (
              <div key={stat.label} className="bg-[#060c16] py-8 md:py-12 text-center">
                <p className="font-serif text-4xl md:text-6xl font-light text-white mb-2">
                  {stat.num}
                  {stat.sup && <sup className="text-xl md:text-2xl text-[#00BFFF]">{stat.sup}</sup>}
                </p>
                <p className="text-[10px] md:text-xs uppercase tracking-[0.2em] text-white/40">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

type ServiceCard = { num: string; name: string; desc: string; linkText: string };

const SERVICE_ICONS = [
  <svg
    key="01"
    width="52"
    height="52"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 21h18M9 21V10h6v11M5 21V7l7-4 7 4v14M12 7v0" />
    <rect x="7" y="10" width="10" height="3" fill="currentColor" fillOpacity="0.15" />
  </svg>,
  <svg
    key="02"
    width="52"
    height="52"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M2 20h20M4 20V10l8-6 8 6v10M10 20v-6h4v6" />
    <path d="M15 10h2v2h-2z" fill="currentColor" fillOpacity="0.3" />
    <path d="M7 10h2v2H7z" fill="currentColor" fillOpacity="0.3" />
  </svg>,
  <svg
    key="03"
    width="52"
    height="52"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 2v20M17 5H9.5a3.5 3.5 0 100 7h5a3.5 3.5 0 110 7H6" />
  </svg>,
  <svg
    key="04"
    width="52"
    height="52"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3zM13 13l6 6" />
  </svg>,
];

const DEFAULT_CARDS: ServiceCard[] = [
  {
    num: "01",
    name: "Plot Selling",
    desc: "Residential land parcels in Lucknow's high-growth corridors. Jila Panchayat approvals, clear title deeds, and complete legal documentation — every plot backed by full transparency.",
    linkText: "Explore Plots",
  },
  {
    num: "02",
    name: "Construction",
    desc: "Full home construction — from foundation to finishing. Quality materials, experienced teams, and complete transparency at every phase with on-time delivery guaranteed.",
    linkText: "Build With Us",
  },
  {
    num: "03",
    name: "Investment Consultancy",
    desc: "Expert land investment guidance for first-time buyers, NRIs, and seasoned investors. ROI assessments, location analysis, and long-term portfolio strategy crafted for Lucknow's real estate landscape.",
    linkText: "Grow Your Assets",
  },
  {
    num: "04",
    name: "Architecture & Design",
    desc: "In-house architectural planning tailored to your vision. Concept layouts, elevation designs, complete blueprint documentation — bringing your idea of home to life before a single brick is laid.",
    linkText: "Design Your Space",
  },
];

export function TrustonServicesSection() {
  const c = usePageContent("home.services", {
    eyebrow: "What We Offer",
    title: "Four Pillars of",
    title_accent: "Our Expertise",
    body: "Truston Developers is your complete real estate ecosystem in Lucknow. Whether you're buying land, building a home, seeking investment guidance, or designing your dream space, we bring deep local knowledge and end-to-end capability.",
    cards: DEFAULT_CARDS,
  });

  const services: ServiceCard[] =
    Array.isArray(c.cards) && c.cards.length > 0 ? (c.cards as ServiceCard[]) : DEFAULT_CARDS;

  return (
    <section className="bg-[#f4f7fc] text-[#0d1b2e] relative z-10 border-t border-black/6">
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-20 mb-12">
          <div>
            <Reveal>
              <p className="text-[10px] md:text-xs font-bold uppercase tracking-[0.3em] text-[#004aad] mb-4 flex items-center gap-3">
                <span className="w-8 h-px bg-[#004aad]" />
                {c.eyebrow || "What We Offer"}
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="font-serif text-4xl md:text-5xl font-light leading-tight text-[#0d1b2e]">
                {c.title || "Four Pillars of"}
                <br />
                <em className="text-[#004aad] italic">{c.title_accent || "Our Expertise"}</em>
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.2}>
            <p className="text-base md:text-lg text-[#0d1b2e]/55 leading-relaxed font-light self-end">
              {c.body || "Truston Developers is your complete real estate ecosystem in Lucknow."}
            </p>
          </Reveal>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-white/5">
          {services.map((service, idx) => (
            <Reveal key={service.num ?? idx} delay={idx * 0.1}>
              <div className="bg-[#f4f7fc] relative overflow-hidden group cursor-pointer h-full hover:bg-white transition-colors duration-300 border border-transparent hover:border-[#004aad]/20 flex flex-col">
                <div className="relative h-32 sm:h-36 flex items-center justify-center bg-gradient-to-br from-white to-[#f0f5fb] shrink-0">
                  <div
                    className="text-[#004aad] group-hover:text-[#003a8a] group-hover:scale-110 transition-all duration-500"
                    style={{ filter: "drop-shadow(0 0 8px rgba(0,74,173,0.3))" }}
                  >
                    {SERVICE_ICONS[idx] ?? SERVICE_ICONS[0]}
                  </div>
                  <span className="absolute top-3 right-4 font-serif text-[3rem] font-light text-[#0d1b2e]/10 leading-none select-none pointer-events-none">
                    {service.num}
                  </span>
                </div>
                <div className="p-5 sm:p-8 flex flex-col flex-1">
                  <h3 className="text-base font-medium text-[#0d1b2e] mb-3 tracking-wide group-hover:text-[#004aad] transition-colors duration-300">
                    {service.name}
                  </h3>
                  <p className="text-sm text-[#0d1b2e]/50 leading-relaxed mb-6 flex-1">
                    {service.desc}
                  </p>
                  <span className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.15em] text-[#004aad] font-medium group-hover:gap-4 transition-all duration-300">
                    {service.linkText} <span>→</span>
                  </span>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const DEFAULT_REASONS = [
  {
    num: "01",
    title: "Complete Transparency, Always",
    desc: "Zero ambiguity in every transaction. Plot details, legal status, and pricing disclosed fully upfront — no fine print, no surprises. What you see is exactly what you get.",
  },
  {
    num: "02",
    title: "High-Growth Location Intelligence",
    desc: "Dubagga and surrounding corridors in Lucknow are on a proven appreciation trajectory. We identify and secure high-potential land before the curve, passing that advantage directly to buyers.",
  },
  {
    num: "03",
    title: "Government-Approved, Legally Secure",
    desc: "Every project carries Jila Panchayat approvals and verified title deeds — ensuring your investment is legally clean, compliant, and protected for generations.",
  },
  {
    num: "04",
    title: "One Team, Every Step",
    desc: "Plot acquisition, construction, architecture, investment advisory — all under one roof. No juggling between agencies, no coordination headaches. One trusted partner from search to handover.",
  },
  {
    num: "05",
    title: "Your Land, Your Terms",
    desc: "Build now or hold for appreciation — both are valid strategies and we support both with equal commitment. No pressure, no gimmicks. Just sound advice aligned with your goals.",
  },
];

export function TrustonWhySection() {
  const c = usePageContent("home.why_truston", {
    eyebrow: "The Truston Difference",
    title: "Why Buyers Choose",
    title_accent: "Truston",
    reasons: DEFAULT_REASONS,
  });

  type Reason = { num: string; title: string; desc?: string; text?: string };
  const rawReasons =
    Array.isArray(c.reasons) && (c.reasons as Reason[]).length > 0
      ? (c.reasons as Reason[])
      : DEFAULT_REASONS;
  const reasons = rawReasons.map((r: Reason) => ({ ...r, text: r.desc || r.text || "" }));

  return (
    <section className="relative py-24 md:py-32 px-6 overflow-hidden bg-[#f4f7fc]">
      <Section3DBackground opacity={0.15} />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="mb-4">
          <SwipeReveal delay={0.1}>
            <p className="text-[10px] md:text-xs font-bold uppercase tracking-[0.3em] text-[#004aad] flex items-center gap-3">
              <span className="w-8 h-px bg-[#004aad]" />
              {c.eyebrow || "The Truston Difference"}
            </p>
          </SwipeReveal>
        </div>

        <div className="mb-16">
          <SwipeReveal delay={0.3}>
            <h2 className="font-serif text-4xl md:text-6xl font-light leading-tight text-[#0d1b2e]">
              {c.title || "Why Buyers Choose"}
              <br />
              <em className="text-[#00BFFF] italic">{c.title_accent || "Truston"}</em>
            </h2>
          </SwipeReveal>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-12 lg:gap-20">
          <Reveal delay={0.2}>
            <div className="lg:sticky lg:top-24 self-start">
              <span className="font-serif text-[10rem] font-light leading-none text-[#0d1b2e]/5 block -mb-10">
                5
              </span>
              <p className="font-serif text-xl md:text-2xl font-light italic text-[#0d1b2e]/55 leading-relaxed">
                Reasons to make Truston your real estate partner
              </p>
              <div className="w-10 h-px bg-[#004aad]/40 my-6" />
              <p className="text-xs text-[#0d1b2e]/30 tracking-wide uppercase">
                Lucknow · Uttar Pradesh · Since 2025
              </p>
            </div>
          </Reveal>

          <div className="w-full">
            <Accordion type="single" collapsible className="w-full">
              {reasons.map((reason, idx) => (
                <Reveal key={reason.num} delay={0.1 + idx * 0.1}>
                  <AccordionItem value={`item-${idx}`} className="border-black/10 group">
                    <AccordionTrigger className="hover:no-underline py-6">
                      <div className="flex items-center gap-6 text-left">
                        <span className="text-xs text-[#004aad] tracking-wide font-light shrink-0">
                          {reason.num}
                        </span>
                        <h3 className="text-base md:text-lg font-medium text-[#0d1b2e] tracking-wide group-data-[state=open]:text-[#004aad] transition-colors duration-300">
                          {reason.title}
                        </h3>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="text-[#0d1b2e]/55 leading-relaxed font-light pb-8 pl-[calc(1.5rem+3rem)]">
                      {reason.text}
                    </AccordionContent>
                  </AccordionItem>
                </Reveal>
              ))}
            </Accordion>
          </div>
        </div>
      </div>
    </section>
  );
}

export function TrustonCTAStrip() {
  const c = usePageContent("home.cta", {
    eyebrow: "Limited Plots Available · Kasmandi Kalan & Prime Estate · Lucknow",
    title: "Ready to Claim",
    title_accent: "Your Plot?",
    body: "Jila Panchayat approved residential plots starting at ₹12 Lakhs. Speak directly with our senior advisor for complete clarity on pricing, documentation, and site visits.",
  });

  return (
    <section className="relative py-28 md:py-36 px-6 overflow-hidden bg-[#060f1d] text-white border-t border-white/10">
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[420px] rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(212,175,106,0.12) 0%, rgba(0,74,173,0.14) 45%, transparent 72%)",
            filter: "blur(70px)",
          }}
        />
      </div>

      {/* Subtle architectural hairline frame — never overlaps copy */}
      <div className="max-w-5xl mx-auto relative z-10 rounded-3xl border border-[#00BFFF]/25 bg-white/[0.03] backdrop-blur-sm px-6 py-16 md:px-14 md:py-20 text-center">
        <Reveal>
          <p className="text-[10px] md:text-xs uppercase tracking-[0.35em] text-[#00BFFF] font-bold mb-6 inline-flex items-center gap-3">
            <span className="w-8 h-px bg-[#00BFFF]/60" />
            {String(c.eyebrow || "Limited Plots Available · Lucknow")}
            <span className="w-8 h-px bg-[#00BFFF]/60" />
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <h2 className="font-serif text-4xl sm:text-5xl md:text-7xl font-light leading-[1.02] text-white mb-6 tracking-tight">
            {String(c.title || "Ready to Claim")}
            <br />
            <em className="kk-gold-text italic font-normal">{String(c.title_accent || "Your Plot?")}</em>
          </h2>
        </Reveal>

        <Reveal delay={0.2}>
          <p className="text-sm sm:text-base md:text-lg text-[#d2e0f2] max-w-xl mx-auto mb-10 font-light leading-relaxed">
            {String(
              c.body ||
                "Prices starting at ₹12 Lakhs. Talk to our team today — no obligations, just complete clarity about your investment.",
            )}
          </p>
        </Reveal>

        <Reveal delay={0.3}>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={openConsultationModal}
              className="px-9 py-4 rounded-full bg-[#004aad] text-white text-xs uppercase tracking-[0.2em] font-bold hover:bg-[#005ad1] transition-all duration-300 hover:-translate-y-0.5 shadow-xl"
            >
              Book Free Consultation
            </button>
            <a
              href="/kasmandi-kalan/master-plan"
              className="px-8 py-4 rounded-full border border-white/25 text-white text-xs uppercase tracking-[0.2em] font-bold hover:border-[#00BFFF] hover:text-[#00BFFF] transition-all duration-300"
            >
              Explore 3D Master Plan
            </a>
            <a
              href="tel:+919616061166"
              className="font-serif text-2xl md:text-3xl text-white/90 hover:text-[#00BFFF] transition-colors duration-300 px-3"
            >
              +91 96160-61166
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
