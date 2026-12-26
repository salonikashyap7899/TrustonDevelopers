import { Reveal, SectionEyebrow } from "./Reveal";
import { usePageContent } from "@/hooks/usePageContent";
import { openConsultationModal } from "./ConsultationModal";

const FALLBACK_VIDEO =
  "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/WhatsApp%20Video%202026-05-22%20at%2010.03.14%20PM-QaTFrXd8V3Y9wkvJT59K1CIHabjmqa.mp4";

function isMediaImage(url: string): boolean {
  if (!url) return false;
  return /\.(jpg|jpeg|png|webp|gif|svg|avif|bmp)(\?|$)/i.test(url.split("?")[0]);
}

interface TestimonialItem {
  name: string;
  designation: string;
  description: string;
  profile_image: string;
  video_url?: string;
}

const DEFAULT_ITEMS: TestimonialItem[] = [
  { name: "Ramesh Verma", designation: "Plot Owner, Phase 1", description: "I was skeptical about buying a plot but Prime Estate's team walked me through every document. The land is approved, the location is growing, and the process was completely transparent.", profile_image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&auto=format&fit=crop", video_url: FALLBACK_VIDEO },
  { name: "Anil Singh", designation: "Homeowner", description: "We not only bought our plot from Prime Estate, but also got our home designed by their architecture team. The designs were exactly what we imagined — beautiful and within budget.", profile_image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400&auto=format&fit=crop", video_url: FALLBACK_VIDEO },
  { name: "Mohammed Irfan", designation: "Channel Partner", description: "As a channel partner, I have referred over 20 clients to Prime Estate. The team is responsive, the commission structure is fair, and the product is genuinely good.", profile_image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=400&auto=format&fit=crop", video_url: FALLBACK_VIDEO },
  { name: "Priya Sharma", designation: "Investor, Phase 2", description: "I invested in two plots as a long-term asset. TrustOn's team gave me honest ROI projections, explained the infrastructure timeline clearly, and has been available every step of the way.", profile_image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=400&auto=format&fit=crop", video_url: FALLBACK_VIDEO },
  { name: "Vivek Tiwari", designation: "Plot Owner — Dubagga", description: "The location of Prime Estate is genuinely strategic. Within months of buying, I could already see infrastructure work picking up nearby. TrustOn delivered exactly what they promised.", profile_image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=400&auto=format&fit=crop", video_url: FALLBACK_VIDEO },
  { name: "Suman Mishra", designation: "NRI Investor", description: "Managing property from abroad felt risky — but TrustOn handled everything remotely. Clear documentation, video walkthroughs, and a team that actually picks up the phone.", profile_image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=400&auto=format&fit=crop", video_url: FALLBACK_VIDEO },
  { name: "Deepak Pandey", designation: "First-Time Buyer", description: "As a first-time buyer, I had hundreds of questions. The TrustOn team never made me feel rushed. They educated me, showed me options, and helped me make a confident decision.", profile_image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=400&auto=format&fit=crop", video_url: FALLBACK_VIDEO },
];

function VideoCard({ item }: { item: TestimonialItem }) {
  const videoUrl = item.video_url || FALLBACK_VIDEO;
  const mediaIsImage = isMediaImage(videoUrl);

  return (
    <article className="theme-card group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border transition-shadow duration-200 hover:shadow-xl">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
        {mediaIsImage ? (
          <img
            src={videoUrl}
            alt={item.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        ) : (
          <video
            src={videoUrl}
            poster={item.profile_image}
            controls
            playsInline
            preload="none"
            aria-label={`Video testimonial from ${item.name}`}
            className="h-full w-full object-cover"
          />
        )}
        <span className="absolute left-3 top-3 rounded-full border border-white/30 bg-slate-950/75 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-sm">
          Client story
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5 md:p-6">
        <div className="mb-3 flex gap-1 text-cyan-500" aria-label="5 out of 5 stars">
          {[...Array(5)].map((_, i) => (
            <svg key={i} className="h-3.5 w-3.5 fill-current" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          ))}
        </div>

        <p className="theme-muted mb-5 flex-1 text-sm leading-relaxed italic">
          &ldquo;{item.description}&rdquo;
        </p>

        <div className="flex items-center gap-3 border-t border-[var(--theme-border)] pt-4">
          <img
            src={item.profile_image}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-10 w-10 rounded-full border border-[var(--theme-border)] object-cover"
          />
          <div className="min-w-0">
            <p className="theme-ink text-sm font-semibold">{item.name}</p>
            <p className="theme-accent mt-0.5 text-[10px] font-bold uppercase tracking-[0.12em]">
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
    subtitle: "Voices of excellence from our growing network of homeowners, investors, and partners.",
    cta_text: "Join the future of luxury real estate.",
    items: DEFAULT_ITEMS,
  });

  const items: TestimonialItem[] =
    Array.isArray(c.items) && (c.items as TestimonialItem[]).length > 0
      ? (c.items as TestimonialItem[])
      : DEFAULT_ITEMS;

  return (
    <section className="theme-surface relative overflow-hidden py-20 md:py-28">
      <div className="pointer-events-none absolute right-0 top-0 h-96 w-96 rounded-full bg-[#00BFFF]/[0.035] blur-3xl" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 md:px-8">
        <Reveal>
          <SectionEyebrow>{String(c.eyebrow || "Client Narratives")}</SectionEyebrow>
          <h2 className="theme-ink mx-auto mb-4 max-w-4xl text-center font-serif text-4xl tracking-tight leading-tight md:text-6xl lg:text-7xl">
            {String(c.title || "Distinguished")}{" "}
            <em className="theme-accent italic">{String(c.title_accent || "Partnerships")}</em>
          </h2>
          <p className="theme-muted mx-auto mb-12 mt-4 max-w-2xl text-center text-base leading-relaxed md:mb-14 md:text-lg">
            {String(c.subtitle || "Voices of excellence from our growing network of homeowners, investors, and partners.")}
          </p>
        </Reveal>

        <div className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {items.map((item, index) => (
            <Reveal key={`${item.name}-${index}`} delay={index < 3 ? index * 0.04 : 0}>
              <VideoCard item={item} />
            </Reveal>
          ))}
        </div>

        <div className="mt-14 text-center md:mt-16">
          <Reveal>
            <p className="theme-muted mb-7 font-serif text-xl italic md:text-2xl">
              {String(c.cta_text || "Join the future of luxury real estate.")}
            </p>
            <button
              onClick={openConsultationModal}
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-[var(--theme-accent)] px-9 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--theme-accent)] transition-colors duration-200 hover:bg-[var(--theme-accent)] hover:text-white"
            >
              Book a Free Consultation
            </button>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
