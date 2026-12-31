import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { KASMANDI_PROJECT } from "@/data/kasmandi";
import { KasmandiSubNav } from "@/components/kasmandi/KasmandiSubNav";
import { Play, X } from "lucide-react";

export const Route = createFileRoute("/kasmandi-kalan/gallery")({
  head: () => ({
    meta: [
      { title: "Photo & Video Gallery | Kasmandi Kalan, Malihabad, Lucknow" },
      {
        name: "description",
        content:
          "View aerial photographs, infrastructure development progress, internal roads, green parks, and project walkthrough videos of Kasmandi Kalan Enclave.",
      },
    ],
  }),
  component: GalleryPage,
});

const CATS = ["All", "Site Progress", "Infrastructure", "Lifestyle", "Videos"] as const;

function GalleryPage() {
  const [cat, setCat] = useState<(typeof CATS)[number]>("All");
  const [activeId, setActiveId] = useState<string | null>(null);

  const items =
    cat === "All"
      ? KASMANDI_PROJECT.gallery
      : KASMANDI_PROJECT.gallery.filter((g) => g.category === cat);
  const activeItem = KASMANDI_PROJECT.gallery.find((g) => g.id === activeId) ?? null;

  return (
    <div className="bg-[#f4f7fc] text-[#0d1b2e] min-h-screen pt-[96px] lg:pt-[120px]">
      <KasmandiSubNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.35em] text-[#004aad] font-bold">
              Visual Showcase
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl text-[#0d1b2e] mt-1">
              Image &amp; <em className="italic text-[#004aad]">Video Gallery</em>
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {CATS.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                  cat === c
                    ? "bg-[#004aad] text-white"
                    : "bg-white border border-black/10 text-[#0d1b2e]/70 hover:border-[#004aad]"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveId(item.id)}
              className="group text-left bg-white rounded-2xl overflow-hidden border border-black/8 shadow-sm hover:shadow-xl transition"
            >
              <div className="relative aspect-[16/10] bg-[#0d1b2e] overflow-hidden">
                <img
                  src={item.type === "video" ? item.poster || KASMANDI_PROJECT.heroImage : item.src}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                {item.type === "video" && (
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                    <div className="w-14 h-14 rounded-full bg-white text-[#004aad] flex items-center justify-center shadow-xl group-hover:scale-110 transition">
                      <Play className="w-6 h-6 fill-current ml-0.5" />
                    </div>
                  </div>
                )}
              </div>
              <div className="p-4">
                <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#004aad]">
                  {item.category}
                </span>
                <h3 className="font-serif text-xl text-[#0d1b2e] mt-0.5">{item.title}</h3>
                <p className="text-xs text-[#0d1b2e]/60 mt-1">{item.caption}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      {activeItem && (
        <div
          className="fixed inset-0 z-[9995] bg-black/90 flex items-center justify-center p-4"
          onClick={() => setActiveId(null)}
        >
          <button
            onClick={() => setActiveId(null)}
            className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/30 transition"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="max-w-4xl w-full space-y-3" onClick={(e) => e.stopPropagation()}>
            {activeItem.type === "video" ? (
              <video
                src={activeItem.src}
                poster={activeItem.poster}
                controls
                autoPlay
                className="w-full max-h-[75vh] rounded-2xl bg-black"
              />
            ) : (
              <img
                src={activeItem.src}
                alt={activeItem.title}
                className="w-full max-h-[75vh] object-contain rounded-2xl"
              />
            )}
            <div className="text-center text-white">
              <h3 className="font-serif text-2xl">{activeItem.title}</h3>
              <p className="text-xs text-white/70 mt-1">{activeItem.caption}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
