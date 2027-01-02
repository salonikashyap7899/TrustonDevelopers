import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Route as RouteIcon,
  Trees,
  Zap,
  Droplets,
  Camera,
  Sun,
  Store,
  MapPin,
  Calendar,
  MessageCircle,
  CheckCircle2,
  ArrowRight,
  ChevronDown,
  Phone,
  Play,
} from "lucide-react";
import { KASMANDI_PROJECT, TARGET_UP_MARKETS, type PlotRecord } from "@/data/kasmandi";
import { getPublicCatalog } from "@/lib/platform.functions";
import { KasmandiSubNav } from "@/components/kasmandi/KasmandiSubNav";
import { InteractiveMasterPlan } from "@/components/kasmandi/InteractiveMasterPlan";
import { PlotPriceCalculator } from "@/components/kasmandi/PlotPriceCalculator";
import { LeadCaptureForm } from "@/components/kasmandi/LeadCaptureForm";
import { buildWhatsAppLink } from "@/lib/pricing";

const ICON_MAP = {
  ShieldCheck,
  Route: RouteIcon,
  Trees,
  Zap,
  Droplets,
  Camera,
  Sun,
  Store,
} as const;

export const Route = createFileRoute("/kasmandi-kalan/")({
  head: () => ({
    meta: [
      { title: "Kasmandi Kalan Residential Plots, Malihabad Lucknow | TrustOn Developers" },
      {
        name: "description",
        content:
          "Jila Panchayat approved residential plotted township at Kasmandi Kalan, Malihabad, Lucknow (UP). Interactive master plan, live plot inventory, starting ₹20.00L* (₹2,000/sqft), 30–90 day payment model & wide roads.",
      },
      {
        name: "keywords",
        content:
          "Kasmandi Kalan plots, Malihabad Lucknow residential plots, Hardoi Road plots Lucknow, Jila Panchayat approved plots, TrustOn Developers Kasmandi Kalan",
      },
      { property: "og:title", content: "Kasmandi Kalan Enclave — Residential Plots in Malihabad, Lucknow" },
      {
        property: "og:description",
        content:
          "Explore live plot availability, interactive master plan, price calculator & book a free site visit at Kasmandi Kalan, Lucknow.",
      },
      { property: "og:image", content: "/assets/building-plots.jpg" },
    ],
  }),
  loader: async () => {
    const data = await getPublicCatalog();
    const project = data.projects.find((p) => p.slug === "kasmandi-kalan") ?? KASMANDI_PROJECT;
    const plots = data.plots.filter((p) => p.projectId === project.id);
    return { project, plots };
  },
  component: KasmandiOverviewPage,
});

function KasmandiOverviewPage() {
  const { project, plots } = Route.useLoaderData();
  const [enquirePlotCode, setEnquirePlotCode] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const availableCount = plots.filter((p) => p.status === "available").length;

  const handleEnquirePlot = (plot: PlotRecord) => {
    setEnquirePlotCode(plot.plotCode);
    document.getElementById("enquiry-desk")?.scrollIntoView({ behavior: "smooth" });
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: project.name,
    description: project.tagline,
    url: "https://trustondevelopers.in/kasmandi-kalan",
    image: project.heroImage,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Kasmandi Kalan, Hardoi Road–Malihabad Corridor",
      addressLocality: "Lucknow",
      addressRegion: "Uttar Pradesh",
      postalCode: "226102",
      addressCountry: "IN",
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: project.baseRateSqft * 1000,
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <div className="kk-surface-page min-h-screen overflow-x-hidden">
      {/* Structured Data for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Top Offset for Fixed Nav + Luxury Hero */}
      <section className="relative pt-[96px] lg:pt-[116px] min-h-[86vh] flex items-center bg-[#060f1d] overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src={project.heroImage}
            alt="Kasmandi Kalan Enclave Malihabad Lucknow"
            className="w-full h-full object-cover opacity-38 scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#050d1a] via-[#071326]/90 to-[#060f1d]/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050d1a] via-transparent to-[#050d1a]/40" />
          <div
            className="absolute -top-32 -left-24 w-[520px] h-[520px] rounded-full pointer-events-none"
            style={{
              background: "radial-gradient(circle, rgba(0,191,255,0.16) 0%, transparent 70%)",
              filter: "blur(70px)",
            }}
          />
          <div
            className="absolute bottom-0 right-1/4 w-[480px] h-[480px] rounded-full pointer-events-none"
            style={{
              background: "radial-gradient(circle, rgba(0,74,173,0.16) 0%, transparent 70%)",
              filter: "blur(80px)",
            }}
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 py-16 lg:py-20 grid lg:grid-cols-12 gap-10 items-center w-full">
          <motion.div
            className="lg:col-span-7 space-y-6"
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="inline-flex flex-wrap items-center gap-2.5">
              <span className="px-4 py-1.5 rounded-full bg-[#00BFFF]/15 border border-[#00BFFF]/40 text-[#00BFFF] text-[10px] uppercase tracking-[0.25em] font-bold">
                {project.approval}
              </span>
              <span className="px-4 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[10px] uppercase tracking-[0.2em] font-bold inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
                {availableCount} Plots Available Live
              </span>
            </div>

            <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl text-white leading-[0.94] font-light tracking-tight">
              Kasmandi Kalan{" "}
              <em className="italic kk-gold-text font-normal">Enclave</em>
            </h1>

            <p className="text-[#d7e4f5] text-base sm:text-lg max-w-xl leading-relaxed flex items-start gap-2.5">
              <MapPin className="w-5 h-5 text-[#00BFFF] shrink-0 mt-0.5" />
              <span>{project.address}</span>
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {[
                { k: "Starting From", v: project.startingPriceLabel },
                { k: "Base Rate", v: `₹${project.baseRateSqft.toLocaleString("en-IN")}/sqft` },
                { k: "Township Area", v: `${project.totalAreaAcres} Acres` },
                { k: "Road Width", v: "30 & 40 ft" },
              ].map((stat) => (
                <div
                  key={stat.k}
                  className="rounded-2xl bg-white/[0.08] border border-white/15 backdrop-blur-md px-4 py-3.5 hover:border-[#00BFFF]/50 transition duration-300"
                >
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#b9cde6] font-semibold">{stat.k}</p>
                  <p className="text-base sm:text-lg font-bold text-white mt-0.5">{stat.v}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-3">
              <Link
                to="/kasmandi-kalan/master-plan"
                className="px-7 py-3.5 rounded-full bg-gradient-to-r from-[#004aad] to-[#0077e6] text-white text-xs font-bold uppercase tracking-[0.18em] hover:brightness-110 transition-all duration-300 hover:-translate-y-0.5 inline-flex items-center gap-2 shadow-[0_14px_34px_-12px_rgba(0,119,230,0.7)]"
              >
                Explore 3D Master Plan <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/kasmandi-kalan/site-visit"
                search={{}}
                className="kk-light-pill px-7 py-3.5 rounded-full bg-white text-[#071326] text-xs font-bold uppercase tracking-[0.18em] hover:bg-[#f0f5ff] transition-all duration-300 hover:-translate-y-0.5 inline-flex items-center gap-2 shadow-lg"
              >
                <Calendar className="w-4 h-4 text-[#004aad]" /> Book Site Visit
              </Link>
              <a
                href={buildWhatsAppLink(
                  project.whatsappNumber,
                  "Hi TrustOn Developers, I'm interested in Kasmandi Kalan Enclave (Malihabad, Lucknow). Please share brochure, price list & site location.",
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3.5 rounded-full bg-[#25D366] text-[#052311] text-xs font-bold uppercase tracking-[0.18em] hover:brightness-105 transition-all duration-300 hover:-translate-y-0.5 inline-flex items-center gap-2 shadow-lg"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp
              </a>
            </div>
          </motion.div>

          {/* Hero Quick Lead Card */}
          <motion.div
            className="lg:col-span-5"
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          >
            <LeadCaptureForm
              projectId={project.id}
              projectName={project.name}
              whatsappNumber={project.whatsappNumber}
              defaultSource="hero_quick_form"
              heading="Get Live Price Sheet"
              subtitle="Instant developer rates, available plot list & legal verification pack."
              compact
            />
          </motion.div>
        </div>
      </section>

      {/* Secondary Navigation Bar */}
      <KasmandiSubNav />

      {/* Project Overview & Highlights */}
      <section className="max-w-7xl mx-auto px-6 py-16 lg:py-24">
        <div className="grid lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-[11px] uppercase tracking-[0.35em] text-[#004aad] font-bold">
              Project Overview
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl text-[#0d1b2e] leading-tight">
              Planned Living on Lucknow’s <em className="italic text-[#004aad]">Rising West Corridor</em>
            </h2>
            <p className="text-sm sm:text-base text-[#0d1b2e]/75 leading-relaxed">
              Positioned in the serene green belt of Kasmandi Kalan, Malihabad — just 1.8 km from Hardoi Road
              (NH-731) and minutes from the Lucknow Outer Ring Road — this 18.5-acre plotted township blends
              clear legal titles, wide paved boulevards, and strong long-term appreciation potential.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="rounded-2xl bg-white border border-black/8 p-4">
                <p className="text-[10px] uppercase tracking-wider text-[#0d1b2e]/50 font-semibold">Possession</p>
                <p className="text-sm font-bold text-[#0d1b2e] mt-1">{project.possession}</p>
              </div>
              <div className="rounded-2xl bg-white border border-black/8 p-4">
                <p className="text-[10px] uppercase tracking-wider text-[#0d1b2e]/50 font-semibold">Plot Sizes</p>
                <p className="text-sm font-bold text-[#0d1b2e] mt-1">1,000 – 1,500 sq ft avg.</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={`tel:${project.phoneNumber.replace(/[^+\d]/g, "")}`}
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#004aad] hover:underline"
              >
                <Phone className="w-4 h-4" /> Talk to Advisor: {project.phoneNumber}
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-3.5">
            {project.highlights.map((h) => (
              <div
                key={h}
                className="flex items-start gap-3 bg-white rounded-2xl border border-black/6 p-4 shadow-xs hover:border-[#004aad]/30 transition"
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <p className="text-sm text-[#0d1b2e]/85 leading-snug">{h}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Master Plan & Live Plot Inventory */}
      <section id="master-plan" className="bg-white border-y border-black/6 py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.35em] text-[#004aad] font-bold">
                Live 3D &amp; 2D Plot Inventory
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl text-[#0d1b2e] mt-1">
                Interactive <em className="italic text-[#004aad]">3D Master Plan</em>
              </h2>
              <p className="text-sm text-[#0d1b2e]/75 mt-2 max-w-2xl">
                Explore the township in interactive 3D with Golden Hour &amp; Night lighting, or switch to the 2D blueprint and tabular inventory. Click any plot for exact PLC, UP stamp duty &amp; EMI.
              </p>
            </div>
            <Link
              to="/kasmandi-kalan/master-plan"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#004aad] hover:underline"
            >
              Open Full-Screen 3D Plan <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <InteractiveMasterPlan
            plots={plots}
            projectName={project.name}
            whatsappNumber={project.whatsappNumber}
            onEnquirePlot={handleEnquirePlot}
          />
        </div>
      </section>

      {/* Plot Price & EMI Calculator */}
      <section className="max-w-7xl mx-auto px-6 py-16 lg:py-24">
        <PlotPriceCalculator defaultRate={project.baseRateSqft} whatsappNumber={project.whatsappNumber} />
      </section>

      {/* Amenities Grid */}
      <section className="bg-[#060f1d] text-white py-16 lg:py-24 relative overflow-hidden">
        <div
          className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(0,191,255,0.10) 0%, transparent 70%)", filter: "blur(80px)" }}
        />
        <div className="max-w-7xl mx-auto px-6 space-y-10 relative z-10">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-[11px] uppercase tracking-[0.35em] text-[#00BFFF] font-bold">
              Township Infrastructure
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl mt-1 text-white">
              Curated <em className="italic kk-gold-text">Lifestyle Amenities</em>
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {project.amenities.map((a) => {
              const Icon = ICON_MAP[a.icon as keyof typeof ICON_MAP] ?? ShieldCheck;
              return (
                <div
                  key={a.title}
                  className="rounded-2xl bg-white/[0.05] border border-white/12 p-5 hover:border-[#00BFFF]/50 hover:-translate-y-1 transition-all duration-300 backdrop-blur-sm"
                >
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#004aad]/40 to-[#00bfff]/20 border border-[#00bfff]/30 text-[#72d6ff] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif text-xl font-medium text-white">{a.title}</h3>
                  <p className="text-xs text-[#c7d7eb] mt-2 leading-relaxed">{a.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Connectivity Snapshot */}
      <section className="max-w-7xl mx-auto px-6 py-16 lg:py-24 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.35em] text-[#004aad] font-bold">
              Location Advantage
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl text-[#0d1b2e] mt-1">
              Seamless <em className="italic text-[#004aad]">Connectivity</em>
            </h2>
          </div>
          <Link
            to="/kasmandi-kalan/location"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-[#004aad] text-[#004aad] text-xs font-bold uppercase tracking-wider hover:bg-[#004aad] hover:text-white transition"
          >
            View Interactive Map &amp; Distances <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {project.landmarks.slice(0, 6).map((lm) => (
            <div key={lm.name} className="bg-white rounded-2xl border border-black/8 p-5 shadow-xs">
              <div className="flex items-start justify-between gap-3">
                <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#004aad] text-[10px] font-bold uppercase tracking-wider">
                  {lm.category}
                </span>
                <span className="text-xs font-bold text-[#004aad]">{lm.driveTime} · {lm.distance}</span>
              </div>
              <h3 className="font-serif text-xl text-[#0d1b2e] mt-3">{lm.name}</h3>
              <p className="text-xs text-[#0d1b2e]/60 mt-1">{lm.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Gallery Preview */}
      <section className="bg-white border-y border-black/6 py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.35em] text-[#004aad] font-bold">
                Visual Walkthrough
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl text-[#0d1b2e] mt-1">
                Project <em className="italic text-[#004aad]">Gallery &amp; Video</em>
              </h2>
            </div>
            <Link
              to="/kasmandi-kalan/gallery"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#004aad] hover:underline"
            >
              Explore Full Gallery <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {project.gallery.slice(0, 4).map((item) => (
              <Link
                key={item.id}
                to="/kasmandi-kalan/gallery"
                className="group relative rounded-2xl overflow-hidden aspect-[4/3] bg-[#0d1b2e]"
              >
                <img
                  src={item.type === "video" ? item.poster || project.heroImage : item.src}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0d1b2e]/85 via-transparent to-transparent" />
                {item.type === "video" && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-white/90 text-[#004aad] flex items-center justify-center shadow-lg">
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </div>
                  </div>
                )}
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <p className="text-[10px] uppercase tracking-wider text-[#00BFFF] font-bold">{item.category}</p>
                  <p className="font-serif text-lg leading-tight">{item.title}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Payment Plans */}
      <section className="max-w-7xl mx-auto px-6 py-16 lg:py-24 space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-[11px] uppercase tracking-[0.35em] text-[#004aad] font-bold">
            Flexible Ownership
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl text-[#0d1b2e] mt-1">
            Transparent <em className="italic text-[#004aad]">Payment Plans</em>
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {project.paymentPlans.map((plan, idx) => (
            <div
              key={plan.id}
              className={`rounded-3xl border p-6 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 ${
                idx === 0
                  ? "bg-gradient-to-b from-[#081529] to-[#0d2240] text-white border-[#00BFFF]/45 shadow-[0_24px_60px_-24px_rgba(7,19,38,0.55)]"
                  : "kk-premium-card text-[var(--foreground)]"
              }`}
            >
              <div>
                <span
                  className={`text-[10px] uppercase tracking-[0.22em] font-bold ${
                    idx === 0 ? "text-[#00BFFF]" : "text-[#004aad]"
                  }`}
                >
                  Option 0{idx + 1}{idx === 0 ? " · Most Popular" : ""}
                </span>
                <h3 className={`font-serif text-2xl mt-1 ${idx === 0 ? "text-white" : "text-[#0d1b2e]"}`}>{plan.name}</h3>
                <p className={`text-xs mt-2 leading-relaxed ${idx === 0 ? "text-[#c7d7eb]" : "text-[#0d1b2e]/75"}`}>
                  {plan.description}
                </p>
                <div className="mt-5 space-y-2.5">
                  {plan.milestones.map((m) => (
                    <div
                      key={m.label}
                      className={`flex items-center justify-between text-xs pb-2 border-b ${
                        idx === 0 ? "border-white/12" : "border-black/8"
                      }`}
                    >
                      <span className={idx === 0 ? "text-[#e5eefb]" : "text-[#0d1b2e]/85"}>{m.label}</span>
                      <span className={`font-bold ${idx === 0 ? "text-[#00BFFF]" : "text-[#004aad]"}`}>
                        {m.percent}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <a
                href="#enquiry-desk"
                className={`mt-6 py-3 rounded-xl text-center text-xs font-bold uppercase tracking-wider transition ${
                  idx === 0
                    ? "bg-[#00BFFF] text-[#04090f] hover:brightness-110"
                    : "bg-[#004aad] text-white hover:bg-[#003a8c]"
                }`}
              >
                Request Plan Sheet
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Why Invest Here? — Growth Markets & Value Proposition */}
      <section className="max-w-7xl mx-auto px-6 py-16 lg:py-24">
        <div className="rounded-3xl bg-white border border-black/8 p-8 sm:p-10 shadow-sm grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-[11px] uppercase tracking-[0.35em] text-emerald-700 font-bold">
              Why Invest Here?
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#0d1b2e] leading-tight">
              Built for Investors Across <em className="italic text-[#004aad]">Uttar Pradesh</em>
            </h2>
            <p className="text-sm text-[#0d1b2e]/70 leading-relaxed">
              With direct NH-731 highway connectivity, Outer Ring Road access, a transparent 30–90 day payment
              model, and clear freehold title documentation, Kasmandi Kalan Enclave is positioned for buyers and
              investors seeking high-appreciation residential land in Lucknow.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              {TARGET_UP_MARKETS.map((city) => (
                <span
                  key={city}
                  className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold"
                >
                  {city}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
            {[
              { title: "₹2,000/sqft Benchmark", desc: "Transparent plot-wise pricing with live availability tracking directly from the master plan." },
              { title: "1,000–1,500 sqft Average", desc: "High-demand residential plot configurations ideal for end-users and resale liquidity." },
              { title: "30–90 Day Payment Model", desc: "Structured milestone plans for smooth allotment, registry, and possession." },
              { title: "Central CRM & Support", desc: "Instant lead assignment, site visit scheduling, and verified documentation via our authorised team." },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl bg-[#f4f7fc] border border-black/6 p-5">
                <p className="font-serif text-xl text-[#0d1b2e]">{item.title}</p>
                <p className="text-xs text-[#0d1b2e]/70 mt-1.5 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Enquiry Desk + FAQs */}
      <section id="enquiry-desk" className="bg-[#eef3fa] border-t border-black/6 py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7">
            <LeadCaptureForm
              projectId={project.id}
              projectName={project.name}
              defaultPlotCode={enquirePlotCode}
              whatsappNumber={project.whatsappNumber}
              showVisitSchedule
              heading={
                enquirePlotCode
                  ? `Hold / Enquire Plot ${enquirePlotCode}`
                  : "Enquire & Schedule a Site Visit"
              }
              subtitle="Direct developer pricing · Auto-synced with TRUVI CRM · Assigned advisor replies within 2 hours."
            />
          </div>

          <div className="lg:col-span-5 space-y-4">
            <p className="text-[11px] uppercase tracking-[0.35em] text-[#004aad] font-bold">
              Frequently Asked Questions
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#0d1b2e]">
              Everything You Need to <em className="italic text-[#004aad]">Know</em>
            </h2>
            <div className="space-y-2.5 pt-2">
              {project.faqs.map((faq, i) => (
                <div key={faq.q} className="bg-white rounded-2xl border border-black/8 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq((cur) => (cur === i ? null : i))}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-3"
                  >
                    <span className="text-sm font-semibold text-[#0d1b2e]">{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#004aad] shrink-0 transition-transform ${
                        openFaq === i ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {openFaq === i && (
                    <p className="px-5 pb-4 text-xs text-[#0d1b2e]/70 leading-relaxed">{faq.a}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
