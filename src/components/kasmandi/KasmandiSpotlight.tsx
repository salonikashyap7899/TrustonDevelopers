import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, Box, Calendar, MapPin, ShieldCheck } from "lucide-react";

export function KasmandiSpotlight() {
  return (
    <section
      className="relative py-20 md:py-28 px-6 overflow-hidden border-y"
      style={{
        background: "linear-gradient(180deg, #060f1d 0%, #09172b 100%)",
        borderColor: "rgba(0,191,255,0.22)",
      }}
    >
      <div
        className="absolute -top-24 right-1/4 w-[540px] h-[540px] rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle, rgba(0,191,255,0.12) 0%, transparent 70%)",
          filter: "blur(90px)",
        }}
      />

      <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 lg:gap-16 items-center relative z-10">
        {/* Visual Editorial Frame */}
        <motion.div
          className="lg:col-span-6"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="relative rounded-3xl overflow-hidden border border-[#00BFFF]/30 shadow-[0_32px_90px_-30px_rgba(0,0,0,0.8)] aspect-[4/3]">
            <img
              src="/assets/aerial-township.jpg"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = "/assets/building-plots.jpg";
              }}
              alt="Kasmandi Kalan Enclave — Malihabad, Lucknow"
              className="w-full h-full object-cover"
              loading="lazy"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "linear-gradient(180deg, rgba(6,15,29,0.12) 0%, rgba(6,15,29,0.78) 100%)",
              }}
            />
            <div className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full bg-[#060f1d]/80 backdrop-blur-md border border-emerald-400/45 px-4 py-1.5 text-[10px] uppercase tracking-[0.22em] text-emerald-300 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Now Launching · Interactive Master Plan Live
            </div>
            <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-[#00BFFF] font-semibold">
                  18.5 Acres · Freehold Plotted Township
                </p>
                <p className="font-serif text-3xl text-white">Kasmandi Kalan Enclave</p>
              </div>
              <span className="px-3.5 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-bold">
                From ₹20.00 L*
              </span>
            </div>
          </div>
        </motion.div>

        {/* Copy & Luxury CTAs */}
        <motion.div
          className="lg:col-span-6 space-y-6 text-white"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.75, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="text-[11px] uppercase tracking-[0.35em] text-[#00BFFF] font-bold flex items-center gap-3">
            <span className="w-8 h-px bg-[#00BFFF]" />
            Signature Development · Lucknow
          </p>

          <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl leading-[0.98] font-light text-white">
            Crafted for Legacy Living at{" "}
            <em className="italic kk-gold-text font-normal">Malihabad</em>
          </h2>

          <p className="text-[#c8d8ee] text-sm sm:text-base leading-relaxed max-w-xl font-light">
            Experience our flagship plotted community with 30–40 ft wide paved boulevards, a grand
            gated entrance, central orchard park, and interactive 3D plot-by-plot selection — just
            1.8 km from Hardoi Road (NH-731).
          </p>

          <div className="grid grid-cols-3 gap-3 py-2 border-y border-white/12">
            {[
              { k: "Payment Plan", v: "30–90 Days" },
              { k: "Base Rate", v: "₹2,000/sqft" },
              { k: "Avg. Size", v: "1,000–1,500" },
            ].map((s) => (
              <div key={s.k} className="py-2">
                <p className="font-serif text-2xl sm:text-3xl text-[#00BFFF]">{s.v}</p>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#9eb6d4] mt-0.5 font-semibold">
                  {s.k}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 text-xs text-[#d6e4f7]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#00BFFF]" /> 12 mins to Outer Ring Road
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#00BFFF]" /> Clear Title · Immediate Registry
            </span>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/kasmandi-kalan/master-plan"
              className="px-7 py-3.5 rounded-full bg-[#00BFFF] text-[#04090f] text-xs font-bold uppercase tracking-[0.18em] inline-flex items-center gap-2 hover:brightness-110 transition-all duration-300 hover:-translate-y-0.5 shadow-xl"
            >
              <Box className="w-4 h-4" /> Explore 3D Master Plan
            </Link>
            <Link
              to="/kasmandi-kalan"
              className="px-6 py-3.5 rounded-full border border-white/25 text-white text-xs font-bold uppercase tracking-[0.18em] inline-flex items-center gap-2 hover:border-[#00BFFF] hover:text-[#00BFFF] transition-all duration-300"
            >
              Project Overview <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/kasmandi-kalan/site-visit"
              search={{}}
              className="px-6 py-3.5 rounded-full bg-[#004aad] text-white text-xs font-bold uppercase tracking-[0.18em] inline-flex items-center gap-2 hover:bg-[#005cd4] transition-all duration-300"
            >
              <Calendar className="w-4 h-4" /> Book Visit
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
