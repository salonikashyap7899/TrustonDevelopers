import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Reveal } from "@/components/Reveal";
import { ALL_ARTICLES } from "@/data/articles";
import { usePageContent } from "@/hooks/usePageContent";

type BlogBodyBlock =
  | { type: "paragraph"; text: string }
  | { type: "image"; url: string; caption?: string; alt?: string };

export const Route = createFileRoute("/blog/$slug")({
  head: ({ params }) => {
    const article = ALL_ARTICLES.find((a) => a.slug === params.slug);
    return {
      meta: [
        { title: article ? `${article.title} — TrustOn` : "Article — TrustOn" },
        { name: "description", content: article?.excerpt ?? "TrustOn Developers — Real Estate Insights." },
      ],
    };
  },
  component: BlogDetailPage,
});

function BlogDetailPage() {
  const { slug } = Route.useParams();
  const article = ALL_ARTICLES.find((a) => a.slug === slug);

  const defaultBody: BlogBodyBlock[] = article
    ? article.body.map((text) => ({ type: "paragraph", text }))
    : [];

  const cmsData = usePageContent(`blog.post.${slug}`, { body: defaultBody });
  const richBody = (Array.isArray(cmsData.body) ? cmsData.body : defaultBody) as BlogBodyBlock[];

  if (!article) {
    return (
      <div className="min-h-screen bg-[#04090f] flex items-center justify-center" style={{ paddingTop: "140px" }}>
        <div className="text-center">
          <p className="font-serif italic text-6xl text-[#00BFFF] mb-4">404</p>
          <h1 className="font-serif text-3xl text-white mb-4">Article not found</h1>
          <Link to="/blog" className="text-[#00BFFF] text-sm uppercase tracking-widest hover:opacity-70 transition-opacity">
            ← Back to The Legacy Journal
          </Link>
        </div>
      </div>
    );
  }

  const related = ALL_ARTICLES.filter(
    (a) => a.slug !== slug && a.catKey === article.catKey
  ).slice(0, 2);

  return (
    <div className="bg-background text-[#0d1b2e] overflow-x-hidden min-h-screen">

      {/* ── HERO ── */}
      <section className="relative h-[60vh] min-h-[420px] overflow-hidden">
        <img
          src={article.img}
          alt={article.title}
          className="w-full h-full object-cover"
          style={{ filter: "brightness(0.35) saturate(0.7)" }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d1b2e] via-[#0d1b2e]/30 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0d1b2e]/60 via-transparent to-transparent" />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: "radial-gradient(ellipse 50% 60% at 70% 40%, rgba(0,191,255,0.07) 0%, transparent 70%)" }}
        />

        <div className="absolute bottom-10 left-6 md:left-16 right-6 md:right-16 max-w-3xl text-white">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          >
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-white/60 hover:text-white transition-colors mb-5 font-semibold"
            >
              ← The Legacy Journal
            </Link>
            <div className="flex items-center gap-3 mb-4">
              <span className="inline-block px-3 py-1 border border-white/30 text-white text-[10px] uppercase tracking-[0.2em] rounded-full bg-white/10 backdrop-blur-sm">
                {article.cat}
              </span>
              <span className="text-white/60 text-xs">{article.read}</span>
            </div>
            <h1 className="font-serif text-[clamp(28px,4.5vw,54px)] font-light leading-[1.1] text-white tracking-tight">
              {article.title}
            </h1>
          </motion.div>
        </div>
      </section>

      {/* ── META BAR ── */}
      <div className="border-b border-black/6 bg-white">
        <div className="max-w-3xl mx-auto px-6 md:px-0 py-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-5">
            <div className="w-9 h-9 rounded-full bg-[#004aad]/10 border border-[#004aad]/20 flex items-center justify-center shrink-0">
              <span className="text-[#004aad] text-xs font-bold">T</span>
            </div>
            <div>
              <p className="text-[#0d1b2e] text-sm font-semibold leading-none">{article.author}</p>
              <p className="text-[#0d1b2e]/50 text-[11px] mt-1">{article.date}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="text-[10px] uppercase tracking-[0.12em] text-[#0d1b2e]/60 bg-black/5 border border-black/8 px-2.5 py-1 rounded-full font-medium"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ── ARTICLE BODY ── */}
      <article className="max-w-3xl mx-auto px-6 md:px-0 py-16">
        {/* Lead excerpt */}
        <Reveal>
          <p className="font-serif text-xl md:text-2xl text-[#0d1b2e]/80 leading-relaxed font-light mb-12 pb-12 border-b border-black/6 italic">
            {article.excerpt}
          </p>
        </Reveal>

        {/* Body — paragraphs and inline images */}
        <div className="space-y-7">
          {richBody.map((block, i) =>
            block.type === "image" ? (
              <Reveal key={i} delay={i * 0.03}>
                <figure className="my-2">
                  <img
                    src={block.url}
                    alt={block.alt || ""}
                    className="w-full rounded-2xl object-cover"
                    style={{ maxHeight: "480px", border: "1px solid rgba(0,0,0,0.06)" }}
                  />
                  {block.caption && (
                    <figcaption className="text-center text-[#0d1b2e]/50 text-xs mt-3 italic leading-relaxed">
                      {block.caption}
                    </figcaption>
                  )}
                </figure>
              </Reveal>
            ) : (
              <Reveal key={i} delay={i * 0.04}>
                <p className="text-[#0d1b2e]/80 text-base leading-[1.9] font-light">
                  {block.text}
                </p>
              </Reveal>
            )
          )}
        </div>

        {/* ── CTA STRIP ── */}
        <Reveal>
          <div className="mt-16 rounded-2xl border border-[#004aad]/20 bg-[#004aad]/5 p-8 text-center">
            <p className="text-[#004aad] text-[11px] uppercase tracking-[0.3em] font-bold mb-3">
              Interested in Prime Estate?
            </p>
            <h3 className="font-serif text-2xl text-[#0d1b2e] mb-4">
              Talk to our team — <em className="text-[#004aad] italic">no obligations.</em>
            </h3>
            <p className="text-[#0d1b2e]/60 text-sm mb-6">
              Plots starting at ₹12 Lakhs. Jila Panchayat approved. 47 available now.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href="tel:+919616061166"
                className="px-8 py-3.5 rounded-full text-[12px] font-bold tracking-[0.1em] uppercase transition-all hover:bg-[#003a8a] bg-[#004aad] text-white"
              >
                Call +91 96160-61166
              </a>
              <Link
                to="/contact"
                className="px-8 py-3.5 rounded-full text-[12px] font-bold tracking-[0.1em] uppercase border border-[#004aad]/25 text-[#0d1b2e]/60 hover:border-[#004aad] hover:text-[#004aad] transition-all bg-white"
              >
                Send Enquiry
              </Link>
            </div>
          </div>
        </Reveal>
      </article>

      {/* ── RELATED ARTICLES ── */}
      {related.length > 0 && (
        <section className="py-16 px-6 md:px-16 border-t border-black/6 bg-[#f0f5fb]">
          <div className="max-w-[1180px] mx-auto">
            <p className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#0d1b2e]/50 mb-8">
              More in {article.cat}
            </p>
            <div className="grid md:grid-cols-2 gap-6">
              {related.map((rel) => (
                <Link
                  key={rel.slug}
                  to="/blog/$slug"
                  params={{ slug: rel.slug }}
                  className="flex gap-5 group bg-white p-4 rounded-2xl border border-black/6 hover:border-[#004aad]/30 transition-all"
                >
                  <div className="w-28 h-20 shrink-0 rounded-xl overflow-hidden">
                    <img
                      src={rel.img}
                      alt={rel.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      style={{ filter: "brightness(0.9)" }}
                    />
                  </div>
                  <div className="flex flex-col justify-center">
                    <span className="text-[#004aad] text-[10px] uppercase tracking-[0.15em] font-bold mb-1">{rel.cat}</span>
                    <h4 className="font-serif text-[#0d1b2e] text-sm leading-snug group-hover:text-[#004aad] transition-colors">
                      {rel.title}
                    </h4>
                    <span className="text-[#0d1b2e]/40 text-[10px] mt-1">{rel.date}</span>
                  </div>
                </Link>
              ))}
            </div>
            <div className="mt-10 flex justify-center">
              <Link
                to="/blog"
                className="inline-flex items-center gap-2 px-8 py-3 rounded-full border border-black/15 text-[#0d1b2e]/60 text-[12px] uppercase tracking-[0.12em] font-semibold hover:border-[#004aad]/40 hover:text-[#004aad] transition-all bg-white"
              >
                ← All Articles
              </Link>
            </div>
          </div>
        </section>
      )}

    </div>
  );
}
