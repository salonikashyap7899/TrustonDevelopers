import { Reveal, SectionEyebrow } from "./Reveal";
import { Section3DBackground } from "./Section3DBackground";
import { usePageContent } from "@/hooks/usePageContent";
import { openConsultationModal } from "./ConsultationModal";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Star, Quote } from "lucide-react";
import { AutoCarouselTrack } from "./AutoCarouselTrack";

const LOCAL_GALLERY_FALLBACKS = [
  "/assets/building-plots.jpg",
  "/assets/prime-estate-gate.jpg",
  "/assets/infrastructure-road.jpg",
  "/assets/green-amenities.jpg",
  "/assets/internal-street.jpg",
  "/assets/gallery/prime-boulevard.jpg",
  "/assets/gallery/prime-club.jpg",
];

interface TestimonialItem {
  name: string;
  designation: string;
  description: string;
  profile_image: string;
  video_url?: string;
}

const DEFAULT_ITEMS: TestimonialItem[] = [
  {
    name: "Ramesh Verma",
    designation: "Plot Owner · Phase 1",
    description:
      "I was skeptical about buying a plot but TrustOn's team walked me through every document. The land is approved, the corridor is growing, and the process was completely transparent.",
    profile_image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&auto=format&fit=crop",
    video_url: LOCAL_GALLERY_FALLBACKS[0],
  },
  {
    name: "Anil Singh",
    designation: "Homeowner · Lucknow",
    description:
      "We not only bought our plot from TrustOn, but also got our residence designed by their architecture team. The planning was exactly what we imagined — refined and within budget.",
    profile_image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400&auto=format&fit=crop",
    video_url: LOCAL_GALLERY_FALLBACKS[1],
  },
  {
    name: "Mohammed Irfan",
    designation: "Channel Partner",
    description:
      "As a channel partner, I have referred over 20 families to TrustOn townships. The team is responsive, documentation is spotless, and the development quality speaks for itself.",
    profile_image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=400&auto=format&fit=crop",
    video_url: LOCAL_GALLERY_FALLBACKS[2],
  },
  {
    name: "Priya Sharma",
    designation: "Investor · Phase 2",
    description:
      "I invested in two plots as a long-term asset. TrustOn gave me honest appreciation projections, clear infrastructure timelines, and unwavering post-booking support.",
    profile_image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=400&auto=format&fit=crop",
    video_url: LOCAL_GALLERY_FALLBACKS[3],
  },
  {
    name: "Vivek Tiwari",
    designation: "Plot Owner · Dubagga",
    description:
      "The location along Hardoi Road is genuinely strategic. Within months of buying, infrastructure picked up rapidly. TrustOn delivered every promise on schedule.",
    profile_image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=400&auto=format&fit=crop",
    video_url: LOCAL_GALLERY_FALLBACKS[4],
  },
  {
    name: "Suman Mishra",
    designation: "NRI Investor",
    description:
      "Managing property from abroad felt risky — but TrustOn handled everything seamlessly. Clear legal pack, live video walkthroughs, and proactive advisor updates.",
    profile_image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=400&auto=format&fit=crop",
    video_url: LOCAL_GALLERY_FALLBACKS[5],
  },
  {
    name: "Deepak Pandey",
    designation: "First-Time Buyer",
    description:
      "As a first-time buyer, I had dozens of questions. The TrustOn team never rushed me — they explained title deeds, plot facing, and future resale value with complete honesty.",
    profile_image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=400&auto=format&fit=crop",
    video_url: LOCAL_GALLERY_FALLBACKS[6],
  },
];

function TestimonialCard({
  item,
  index,
  forceDistinct,
}: {
  item: TestimonialItem;
  index: number;
  forceDistinct?: boolean;
}) {
  const rawUrl = String(item.video_url || "").trim();
  const isBrokenOrVideo =
    forceDistinct ||
    !rawUrl ||
    rawUrl.includes("blob.vercel-storage.com") ||
    /\.(mp4|webm|mov)(\?|$)/i.test(rawUrl);
  const coverSrc = isBrokenOrVideo
    ? LOCAL_GALLERY_FALLBACKS[index % LOCAL_GALLERY_FALLBACKS.length]
    : rawUrl;

  return (
    <article
      className="relative flex flex-col shrink-0 w-[300px] sm:w-[330px] rounded-2xl overflow-hidden select-none group border transition-all duration-500 hover:-translate-y-1.5"
      style={{
        background: "var(--surface-elevated)",
        borderColor: "var(--surface-border)",
        boxShadow: "0 18px 48px -26px rgba(7,16,31,0.35)",
      }}
    >
      {/* Distinct editorial photo */}
      <div className="relative w-full h-56 overflow-hidden bg-[#071120]">
        <img
          src={coverSrc}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = LOCAL_GALLERY_FALLBACKS[index % LOCAL_GALLERY_FALLBACKS.length];
          }}
          alt={`${item.name} — ${item.designation}`}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          loading="lazy"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: "linear-gradient(180deg, rgba(6,15,29,0.08) 0%, rgba(6,15,29,0.62) 100%)",
          }}
        />
        <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5 rounded-full bg-[#071120]/75 backdrop-blur-md border border-[#00BFFF]/45 px-3 py-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00BFFF]" />
          <span className="text-[9px] uppercase tracking-[0.18em] text-[#00BFFF] font-bold">
            Verified Owner
          </span>
        </div>
        <Quote className="w-6 h-6 text-white/75 absolute bottom-3.5 right-3.5" />
      </div>

      {/* Card Content */}
      <div className="p-6 flex flex-col flex-1">
        <div className="flex gap-1 mb-3.5">
          {[...Array(5)].map((_, i) => (
            <Star key={i} className="w-3.5 h-3.5 text-[#00BFFF] fill-[#00BFFF]" />
          ))}
        </div>

        <p
          className="text-sm leading-relaxed flex-1 font-light italic mb-5"
          style={{ color: "var(--foreground)" }}
        >
          &ldquo;{item.description}&rdquo;
        </p>

        <div
          className="pt-4 border-t flex items-center gap-3"
          style={{ borderColor: "var(--surface-border)" }}
        >
          <img
            src={item.profile_image}
            alt={item.name}
            className="w-10 h-10 rounded-full object-cover border border-[#00BFFF]/50 shrink-0"
            loading="lazy"
          />
          <div className="min-w-0">
            <p className="font-semibold text-sm truncate" style={{ color: "var(--foreground)" }}>
              {item.name}
            </p>
            <p className="text-[10px] uppercase tracking-[0.18em] font-semibold text-[#004aad] truncate">
              {item.designation}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

export function Testimonials() {
  const c = usePageContent("home.testimonials", {
    eyebrow: "Client Narratives",
    title: "Distinguished",
    title_accent: "Partnerships",
    subtitle: "Voices of trust from homeowners, investors, and channel partners across Lucknow.",
    cta_text: "Explore Kasmandi Kalan Enclave",
    items: DEFAULT_ITEMS,
  });

  const items: TestimonialItem[] =
    Array.isArray(c.items) && (c.items as TestimonialItem[]).length > 0
      ? (c.items as TestimonialItem[])
      : DEFAULT_ITEMS;

  const allSameMedia =
    new Set(items.map((x) => String(x.video_url || "").trim())).size <= 1;
  // Doubled seamlessly so the infinite CSS track loops smoothly forever
  const trackItems = [...items, ...items];

  return (
    <section
      className="relative py-24 md:py-32 overflow-hidden border-y"
      style={{
        background: "var(--surface-soft)",
        borderColor: "var(--surface-border)",
      }}
    >
      <Section3DBackground opacity={0.05} />

      <div className="relative z-10 px-6">
        <Reveal>
          <SectionEyebrow>{String(c.eyebrow || "Client Narratives")}</SectionEyebrow>
          <h2
            className="font-serif text-4xl sm:text-5xl md:text-6xl text-center mb-4 max-w-4xl mx-auto tracking-tight leading-tight"
            style={{ color: "var(--foreground)" }}
          >
            {String(c.title || "Distinguished")}{" "}
            <em className="italic kk-gold-text font-normal">
              {String(c.title_accent || "Partnerships")}
            </em>
          </h2>
          <p
            className="text-center mt-3 mb-14 max-w-xl mx-auto font-light text-base md:text-lg"
            style={{ color: "var(--muted-foreground)" }}
          >
            {String(c.subtitle || "Voices of trust from homeowners, investors, and channel partners.")}
          </p>
        </Reveal>
      </div>

      {/* Smooth Continuous Auto-Scrolling Marquee Carousel */}
      <div className="relative overflow-hidden py-4">
        <div
          className="absolute left-0 top-0 bottom-0 w-20 sm:w-32 z-10 pointer-events-none"
          style={{
            background: "linear-gradient(to right, var(--surface-soft) 0%, transparent 100%)",
          }}
        />
        <div
          className="absolute right-0 top-0 bottom-0 w-20 sm:w-32 z-10 pointer-events-none"
          style={{
            background: "linear-gradient(to left, var(--surface-soft) 0%, transparent 100%)",
          }}
        />

        <AutoCarouselTrack speedPxPerSec={46} className="testimonials-marquee-track px-4">
          {trackItems.map((t, idx) => (
            <TestimonialCard key={`${t.name}-${idx}`} item={t} index={idx} forceDistinct={allSameMedia} />
          ))}
        </AutoCarouselTrack>
      </div>

      {/* Bottom Action */}
      <div className="relative z-10 mt-12 flex flex-wrap items-center justify-center gap-4 px-6">
        <button
          onClick={openConsultationModal}
          className="px-8 py-3.5 rounded-full bg-[#004aad] text-white text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#003a8c] transition-all duration-300 hover:-translate-y-0.5 shadow-lg"
        >
          Book a Consultation
        </button>
        <Link
          to="/kasmandi-kalan/master-plan"
          className="px-8 py-3.5 rounded-full border text-xs font-bold uppercase tracking-[0.2em] inline-flex items-center gap-2 transition-all duration-300 hover:border-[#004aad] hover:text-[#004aad]"
          style={{ borderColor: "var(--surface-border)", color: "var(--foreground)" }}
        >
          3D Master Plan <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </section>
  );
}
