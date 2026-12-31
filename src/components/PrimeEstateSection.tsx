import { motion } from "framer-motion";
import { Reveal } from "./Reveal";
import { Link } from "@tanstack/react-router";
import { usePageContent } from "@/hooks/usePageContent";

const DEFAULT_AMENITIES = [
  "Wide Internal Roads",
  "24/7 Security Guard",
  "Piped Water Supply",
  "Electricity Connection",
  "Landscaped Parks",
  "Underground Drainage",
  "Clear Plot Demarcation",
  "Phased Infrastructure",
];

export function PrimeEstateSection() {
  const c = usePageContent("home.prime_estate", {
    eyebrow: "Flagship Project",
    title: "Prime",
    title_accent: "Estate",
    body: "A masterfully planned residential plot colony at Dubagga, Lucknow — designed for those who want the freedom to build on their own terms, in a location primed for significant growth.",
    stat_1_val: "120",
    stat_1_sup: "+",
    stat_1_label: "Total Plots",
    stat_2_val: "47",
    stat_2_sup: "",
    stat_2_label: "Available Now",
    stat_3_val: "2,400",
    stat_3_sup: "",
    stat_3_label: "Sq. Ft Range",
    stat_4_val: "₹12",
    stat_4_sup: "L+",
    stat_4_label: "Starting Price",
    amenities: DEFAULT_AMENITIES,
  });

  type AmenityItem = { icon?: string; title?: string; desc?: string } | string;
  const rawAmenities =
    Array.isArray(c.amenities) && (c.amenities as AmenityItem[]).length > 0
      ? (c.amenities as AmenityItem[])
      : DEFAULT_AMENITIES;
  const amenities: string[] = rawAmenities
    .map((a: AmenityItem) => (typeof a === "string" ? a : a.title || ""))
    .filter(Boolean);

  const stats = [
    {
      val: String(c.stat_1_val || "120"),
      sup: String(c.stat_1_sup ?? "+"),
      label: String(c.stat_1_label || "Total Plots"),
    },
    {
      val: String(c.stat_2_val || "47"),
      sup: String(c.stat_2_sup ?? ""),
      label: String(c.stat_2_label || "Available Now"),
    },
    {
      val: String(c.stat_3_val || "2,400"),
      sup: String(c.stat_3_sup ?? ""),
      label: String(c.stat_3_label || "Sq. Ft Range"),
    },
    {
      val: String(c.stat_4_val || "₹12"),
      sup: String(c.stat_4_sup ?? "L+"),
      label: String(c.stat_4_label || "Starting Price"),
    },
  ];

  const rawImgUrl = String(c.image_url || "").trim();
  const imgUrl =
    !rawImgUrl || rawImgUrl.includes("blob.vercel-storage.com")
      ? "/assets/prime-estate-gate2.jpg"
      : rawImgUrl;

  return (
    <section className="bg-[#f4f7fc] py-24 md:py-32 px-6 md:px-16 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-20 items-end mb-16">
          <div>
            <Reveal>
              <p className="text-[10px] md:text-xs font-bold uppercase tracking-[0.3em] text-[#004aad] mb-4 flex items-center gap-3">
                <span className="w-7 h-px bg-[#004aad]" />
                {String(c.eyebrow || "Flagship Project")}
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="font-serif text-4xl md:text-6xl font-light leading-tight text-[#0d1b2e]">
                {String(c.title || "Prime")}{" "}
                <em className="italic text-[#004aad]">{String(c.title_accent || "Estate")}</em>
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.2}>
            <p className="text-base md:text-lg text-[#0d1b2e]/45 leading-relaxed font-light">
              {String(
                c.body || "A masterfully planned residential plot colony at Dubagga, Lucknow.",
              )}
            </p>
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <motion.div
            className="grid grid-cols-1 lg:grid-cols-[55%_45%] border border-[#00BFFF]/15 overflow-hidden"
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="relative overflow-hidden min-h-[420px] md:min-h-[600px] flex flex-col justify-end p-10 md:p-12 bg-[#0d1b2e]">
              <img
                src={imgUrl}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = "/assets/prime-estate-gate.jpg";
                }}
                alt="Prime Estate — Main Gate Entrance"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0d1b2e] via-[#0d1b2e]/50 to-transparent" />
              <div className="relative z-10">
                <p className="text-[10px] uppercase tracking-[0.25em] text-[#00BFFF] mb-2 font-medium">
                  Residential Plot Colony · Dubagga
                </p>
                <h3 className="font-serif text-5xl md:text-6xl font-light text-white leading-tight mb-2">
                  {String(c.title || "Prime")}
                  <br />
                  <em className="italic text-[#00BFFF]">{String(c.title_accent || "Estate")}</em>
                </h3>
                <p className="text-sm text-white/40 mt-2">Dubagga, Lucknow · Uttar Pradesh</p>
                <p className="text-[10px] text-white/25 tracking-widest uppercase mt-1">
                  Launched · January 5, 2025
                </p>
              </div>
            </div>

            <div className="bg-white p-8 md:p-12 flex flex-col border-l border-[#004aad]/10">
              <div className="grid grid-cols-2 gap-px bg-[#004aad]/06">
                {stats.map((s, i) => (
                  <div
                    key={s.label}
                    className={`bg-white p-6 md:p-8 ${i < 2 ? "border-b border-[#004aad]/06" : ""}`}
                  >
                    <p className="font-serif text-3xl md:text-4xl font-light text-[#0d1b2e] leading-none">
                      {s.val}
                      {s.sup && <sup className="text-base md:text-lg text-[#004aad]">{s.sup}</sup>}
                    </p>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#0d1b2e]/30 mt-2">
                      {s.label}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex-1">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#00BFFF] mb-4 font-medium">
                  Premium Amenities
                </p>
                <div className="grid grid-cols-2 gap-0">
                  {amenities.map((item) => (
                    <div
                      key={item}
                      className="text-sm text-[#0d1b2e]/45 py-2.5 border-b border-black/[0.06] flex items-center gap-2 font-light"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00BFFF] opacity-60 flex-shrink-0" />
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 p-4 border border-[#004aad]/15 bg-[#004aad]/[0.04] rounded-sm">
                <p className="text-xs text-[#0d1b2e]/45 leading-relaxed">
                  All plots are{" "}
                  <strong className="text-[#004aad] font-medium">Jila Panchayat Approved</strong>{" "}
                  with clear title deeds. Structured layout planning, transparent pricing, and full
                  legal documentation provided at every stage.
                </p>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <Link
                  to="/contact"
                  className="flex-1 text-center bg-[#004aad] text-white py-3.5 text-[11px] uppercase tracking-[0.15em] font-semibold hover:bg-[#003a8a] transition-colors duration-400 rounded-full"
                >
                  Enquire Now
                </Link>
                <Link
                  to="/contact"
                  className="flex-1 text-center border border-[#004aad]/25 text-[#0d1b2e]/50 py-3.5 text-[11px] uppercase tracking-[0.15em] font-medium hover:border-[#004aad]/60 hover:text-[#004aad] transition-all duration-400 rounded-full"
                >
                  Schedule Visit →
                </Link>
              </div>
            </div>
          </motion.div>
        </Reveal>
      </div>
    </section>
  );
}
