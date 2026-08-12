import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState } from "react";
import { Reveal } from "@/components/Reveal";
import lucknowAerialImg from "@/assets/lucknow-aerial.jpg";
import { usePageContent } from "@/hooks/usePageContent";
import { ALL_ARTICLES } from "@/data/articles";

export const Route = createFileRoute("/blog/")({
  head: () => ({
    meta: [
      { title: "The Legacy Journal — TrustOn Developers" },
      {
        name: "description",
        content:
          "Expert perspectives on Lucknow real estate, land investment, architecture, and building generational wealth.",
      },
    ],
  }),
  component: BlogIndexPage,
});

const CATEGORIES = [
  { label: "All", key: "all" },
  { label: "Investment", key: "investment" },
  { label: "Architecture", key: "architecture" },
  { label: "Market Trends", key: "market" },
  { label: "Lifestyle", key: "lifestyle" },
  { label: "Legal & Docs", key: "legal" },
  { label: "NRI Guide", key: "nri" },
];

const tickerItems = [
  { label: "Lucknow Land Prices Up", val: "+22% YoY" },
  { label: "Prime Estate: 73 Plots Sold", val: "47 Remaining" },
  { label: "Dubagga Corridor", val: "High-Growth Zone" },
  { label: "New Infrastructure Bills", val: "Boosting UP Real Estate" },
  { label: "NRI Investment in Lucknow", val: "+35% This Quarter" },
  { label: "100% Jila Panchayat Approved", val: "Legal Security" },
];

function BlogIndexPage() {
  const hero = usePageContent("blog.hero", {
    eyebrow: "Editorial & Insights",
    title: "The",
    title_accent: "Legacy",
    title_suffix: "Journal",
    subtitle:
      "Expert perspectives on Lucknow real estate, land investment, architecture, and the art of building generational wealth.",
  });

  const [activeKey, setActiveKey] = useState("all");
  const [subscribed, setSubscribed] = useState(false);

  const filteredArticles =
    activeKey === "all" ? ALL_ARTICLES : ALL_ARTICLES.filter((a) => a.catKey === activeKey);

  const featuredArticles = ALL_ARTICLES.slice(0, 3);

  return (
    <div className="bg-background text-[#0d1b2e] min-h-screen overflow-x-hidden selection:bg-[#004aad] selection:text-white">
      {/* ── HERO ── */}
      <section className="relative min-h-[70vh] flex items-end overflow-hidden pt-[88px]">
        <div className="absolute inset-0 z-0">
          <img
            src={String(hero.image_url || lucknowAerialImg)}
            alt="Blog Hero"
            className="w-full h-full object-cover"
            style={{ filter: "brightness(0.22) saturate(0.6)" }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0d1b2e]/60 via-transparent to-background" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0d1b2e]/70 to-transparent" />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse 60% 80% at 80% 50%, rgba(0,74,173,0.06) 0%, transparent 70%)",
            }}
          />
        </div>

        <div className="relative z-10 px-6 md:px-12 pb-20 max-w-7xl mx-auto w-full pt-7 text-white">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center gap-3 mb-10">
              <span className="w-8 h-px bg-[#004aad]" />
              <span className="text-[#004aad] text-[11px] uppercase tracking-[0.3em] font-bold">
                {String(hero.eyebrow || "The Legacy Journal")}
              </span>
            </div>
            <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl font-light leading-none tracking-tight text-white mb-6">
              {String(hero.title || "The")}{" "}
              <em className="text-[#00BFFF] italic">{String(hero.title_accent || "Legacy")}</em>
              <br />
              {String(hero.title_suffix || "Journal")}
            </h1>
            <p className="text-white/70 text-base md:text-lg font-light max-w-lg leading-relaxed mb-10">
              {String(
                hero.subtitle ||
                  "Expert perspectives on Lucknow real estate, land investment, architecture, and the art of building generational wealth.",
              )}
            </p>
            <div className="flex flex-wrap items-center gap-10 pt-8 border-t border-white/20">
              {[
                { label: "Published Articles", val: `${ALL_ARTICLES.length}+` },
                { label: "Topics Covered", val: `${CATEGORIES.length - 1} Categories` },
                { label: "Monthly Readers", val: "12,000+" },
              ].map((m) => (
                <div key={m.label} className="flex flex-col gap-1">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-white/50 font-bold">
                    {m.label}
                  </span>
                  <span className="font-serif text-2xl text-[#00BFFF]">{m.val}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Filter bar ── */}
      <div
        className="sticky top-[72px] z-40 bg-white/95 border-b border-black/6 px-6 md:px-12 py-4"
        style={{ backdropFilter: "blur(16px)" }}
      >
        <div className="max-w-7xl mx-auto flex items-center gap-2 flex-wrap">
          <span className="text-[10px] uppercase tracking-[0.2em] text-[#0d1b2e]/50 font-bold mr-3">
            Filter
          </span>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setActiveKey(cat.key)}
              className={`px-4 py-2 text-[11px] uppercase tracking-[0.12em] font-medium border transition-all duration-300 rounded-full ${
                activeKey === cat.key
                  ? "border-[#004aad] text-white bg-[#004aad]"
                  : "border-black/10 text-[#0d1b2e]/50 hover:border-[#004aad]/50 hover:text-[#004aad]"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Featured Stories (only when "All" selected) ── */}
      {activeKey === "all" && (
        <section className="py-16 px-6 md:px-12 bg-[#f0f5fb]">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-baseline justify-between mb-10 pb-5 border-b border-black/6">
              <span className="text-[11px] uppercase tracking-[0.25em] text-[#0d1b2e]/50 font-bold">
                Featured Stories
              </span>
              <span className="text-[11px] text-[#0d1b2e]/40">3 of {ALL_ARTICLES.length}</span>
            </div>
            <div className="grid md:grid-cols-5 gap-px bg-black/6 border border-black/6 rounded-2xl overflow-hidden">
              {/* Main featured */}
              <Link
                to="/blog/$slug"
                params={{ slug: featuredArticles[0].slug }}
                className="md:col-span-3 relative overflow-hidden cursor-pointer group"
                style={{ aspectRatio: "4/3" }}
              >
                <img
                  src={featuredArticles[0].img}
                  alt={featuredArticles[0].title}
                  className="w-full h-full object-cover transition-transform duration-[1.2s] group-hover:scale-105"
                  style={{ filter: "brightness(0.65)" }}
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0d1b2e]/90 via-[#0d1b2e]/20 to-transparent flex flex-col justify-end p-8 md:p-10">
                  <span className="inline-block px-3 py-1 border border-white/30 text-white text-[10px] uppercase tracking-[0.2em] mb-4 w-fit rounded-full bg-black/20 backdrop-blur-sm">
                    {featuredArticles[0].cat}
                  </span>
                  <h2 className="font-serif text-2xl md:text-3xl font-light text-white leading-tight mb-4">
                    {featuredArticles[0].title}
                  </h2>
                  <div className="flex items-center gap-4 flex-wrap">
                    <span className="text-white/70 text-xs">{featuredArticles[0].author}</span>
                    <span className="text-white/50 text-xs">{featuredArticles[0].date}</span>
                    <span className="text-white text-[10px] uppercase tracking-[0.12em] ml-auto">
                      {featuredArticles[0].read} →
                    </span>
                  </div>
                </div>
              </Link>
              {/* Side cards */}
              <div className="md:col-span-2 flex flex-col bg-white">
                {featuredArticles.slice(1).map((art) => (
                  <Link
                    key={art.slug}
                    to="/blog/$slug"
                    params={{ slug: art.slug }}
                    className="relative flex-1 overflow-hidden cursor-pointer group border-t border-black/6 first:border-t-0 p-6 flex flex-col justify-end"
                  >
                    <div className="absolute inset-0 bg-white group-hover:bg-[#f4f7fc] transition-colors duration-300" />
                    <div className="relative z-10">
                      <span className="inline-block px-3 py-1 border border-[#004aad]/20 text-[#004aad] text-[9px] uppercase tracking-[0.2em] mb-3 w-fit rounded-full bg-[#004aad]/5">
                        {art.cat}
                      </span>
                      <h3 className="font-serif text-lg font-light text-[#0d1b2e] leading-snug mb-2 group-hover:text-[#004aad] transition-colors">
                        {art.title}
                      </h3>
                      <span className="text-[#0d1b2e]/50 text-[10px]">
                        {art.date} · {art.read}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── Ticker ── */}
      <div className="border-y border-[#004aad]/15 bg-[#004aad]/5 py-3 overflow-hidden">
        <div
          className="flex gap-16 whitespace-nowrap"
          style={{ animation: "blog-ticker 30s linear infinite" }}
        >
          {[...tickerItems, ...tickerItems].map((item, i) => (
            <div key={i} className="flex items-center gap-3 shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-[#004aad] shrink-0" />
              <span className="text-[#004aad] text-[11px] uppercase tracking-[0.12em]">
                {item.label}
              </span>
              <span className="text-[#0d1b2e]/60 text-[11px]">{item.val}</span>
            </div>
          ))}
        </div>
        <style>{`@keyframes blog-ticker { from { transform: translateX(0); } to { transform: translateX(-50%); } }`}</style>
      </div>

      {/* ── Articles Grid ── */}
      <section className="py-16 px-6 md:px-12 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-baseline justify-between mb-10 pb-5 border-b border-black/6">
            <span className="text-[11px] uppercase tracking-[0.25em] text-[#0d1b2e]/50 font-bold">
              {activeKey === "all"
                ? "All Articles"
                : CATEGORIES.find((c) => c.key === activeKey)?.label}
            </span>
            <span className="text-[11px] text-[#0d1b2e]/40">
              Showing {filteredArticles.length} of {ALL_ARTICLES.length}
            </span>
          </div>

          {filteredArticles.length === 0 ? (
            <div className="py-20 text-center text-[#0d1b2e]/40 text-sm">
              No articles in this category yet.
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredArticles.map((art, i) => (
                <Reveal key={art.slug} delay={i * 0.06}>
                  <Link
                    to="/blog/$slug"
                    params={{ slug: art.slug }}
                    className="block bg-[#f4f7fc] border border-black/6 rounded-xl overflow-hidden cursor-pointer group hover:bg-[#e8edf5] hover:shadow-sm transition-all duration-300 relative flex flex-col h-full"
                  >
                    <div className="overflow-hidden">
                      <img
                        src={art.img}
                        alt={art.title}
                        className="w-full aspect-video object-cover transition-all duration-500 group-hover:scale-105"
                        style={{ filter: "brightness(0.9)" }}
                        loading="lazy"
                      />
                    </div>
                    <div className="absolute top-0 left-0 right-0 h-1 bg-[#004aad] scale-x-0 group-hover:scale-x-100 transition-transform duration-400 origin-left z-10" />
                    <div className="p-7 flex flex-col flex-1">
                      <span className="text-[#004aad] text-[10px] uppercase tracking-[0.2em] font-bold mb-3 block">
                        {art.cat}
                      </span>
                      <h3 className="font-serif text-xl font-light text-[#0d1b2e] leading-snug mb-3 flex-1 group-hover:text-[#004aad] transition-colors">
                        {art.title}
                      </h3>
                      <p className="text-[#0d1b2e]/60 text-sm leading-relaxed mb-6 font-light">
                        {art.excerpt}
                      </p>
                      <div className="flex items-center justify-between pt-5 border-t border-black/6">
                        <span className="text-[#0d1b2e]/40 text-[10px] tracking-wide">
                          {art.date}
                        </span>
                        <span className="text-[#004aad] text-[10px] uppercase tracking-[0.12em] flex items-center gap-1 group-hover:gap-3 transition-all duration-300">
                          Read Article →
                        </span>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Newsletter ── */}
      <section className="py-20 px-6 md:px-12 border-t border-black/6 bg-[#f0f5fb]">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          <Reveal>
            <div>
              <span className="text-[#004aad] text-[10px] uppercase tracking-[0.3em] font-bold block mb-5">
                Stay Informed
              </span>
              <h2 className="font-serif text-4xl md:text-5xl font-light leading-tight text-[#0d1b2e]">
                The <em className="text-[#004aad] italic">Legacy Letter</em>
                <br />
                Every Fortnight
              </h2>
              <p className="text-[#0d1b2e]/60 text-sm mt-5 leading-relaxed font-light max-w-sm">
                Market intelligence, investment insights, and architectural inspiration — curated by
                TrustOn's experts.
              </p>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="flex flex-col gap-4">
              {subscribed ? (
                <div className="p-8 border border-[#004aad]/30 bg-white rounded-2xl text-center">
                  <p className="text-[#004aad] text-lg font-serif">Subscribed ✓</p>
                  <p className="text-[#0d1b2e]/60 text-sm mt-2">
                    Thank you for joining The Legacy Letter.
                  </p>
                </div>
              ) : (
                <div className="bg-white p-6 rounded-2xl border border-black/6">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#0d1b2e]/50 font-bold mb-4">
                    Subscribe to the Newsletter
                  </p>
                  <div className="flex flex-col gap-3">
                    <input
                      type="text"
                      placeholder="Your full name"
                      className="bg-[#f4f7fc] border border-black/10 text-[#0d1b2e] text-sm px-5 py-4 rounded-xl outline-none focus:border-[#004aad] transition-colors duration-300 placeholder:text-[#0d1b2e]/40"
                    />
                    <div className="flex gap-0">
                      <input
                        type="email"
                        placeholder="Your email address"
                        className="flex-1 bg-[#f4f7fc] border border-black/10 border-r-0 text-[#0d1b2e] text-sm px-5 py-4 rounded-l-xl outline-none focus:border-[#004aad] transition-colors duration-300 placeholder:text-[#0d1b2e]/40"
                      />
                      <button
                        onClick={() => setSubscribed(true)}
                        className="px-6 py-4 text-[11px] uppercase tracking-[0.12em] font-bold rounded-r-xl transition-all duration-300 whitespace-nowrap bg-[#004aad] text-white hover:bg-[#003a8a]"
                      >
                        Subscribe
                      </button>
                    </div>
                  </div>
                  <p className="text-[#0d1b2e]/40 text-[11px] mt-4 text-center">
                    No spam. Unsubscribe at any time.
                  </p>
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
