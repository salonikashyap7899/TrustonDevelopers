import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { KASMANDI_PROJECT } from "@/data/kasmandi";
import { KasmandiSubNav } from "@/components/kasmandi/KasmandiSubNav";
import { MapPin, Navigation, Calendar, TrendingUp, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/kasmandi-kalan/location")({
  head: () => ({
    meta: [
      { title: "Location & Connectivity | Kasmandi Kalan, Malihabad, Lucknow" },
      {
        name: "description",
        content:
          "Strategic location advantages of Kasmandi Kalan Enclave — 1.8 km from Hardoi Road (NH-731), 12 mins to Outer Ring Road, 18 mins to Dubagga, Lucknow.",
      },
    ],
  }),
  component: LocationConnectivityPage,
});

const CATEGORIES = ["All", "Transport", "Education", "Healthcare", "Lifestyle", "Hubs"] as const;

function LocationConnectivityPage() {
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]>("All");
  const filtered =
    cat === "All"
      ? KASMANDI_PROJECT.landmarks
      : KASMANDI_PROJECT.landmarks.filter((l) => l.category === cat);

  return (
    <div className="bg-[#f4f7fc] text-[#0d1b2e] min-h-screen pt-[96px] lg:pt-[120px]">
      <KasmandiSubNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-[11px] uppercase tracking-[0.35em] text-[#004aad] font-bold">
              Strategic Growth Corridor
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl text-[#0d1b2e]">
              Location &amp; <em className="italic text-[#004aad]">Connectivity</em>
            </h1>
            <p className="text-sm text-[#0d1b2e]/70 flex items-center gap-2 max-w-2xl">
              <MapPin className="w-4 h-4 text-[#004aad] shrink-0" />
              {KASMANDI_PROJECT.address}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a
              href="https://www.google.com/maps/search/?api=1&query=Kasmandi+Kalan+Malihabad+Lucknow+Uttar+Pradesh"
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-full border border-[#004aad] text-[#004aad] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 hover:bg-blue-50 transition"
            >
              <Navigation className="w-3.5 h-3.5" /> Open Google Maps
            </a>
            <Link
              to="/kasmandi-kalan/site-visit"
              search={{}}
              className="px-5 py-2.5 rounded-full bg-[#004aad] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 hover:bg-[#003a8c] transition"
            >
              <Calendar className="w-3.5 h-3.5" /> Book Free Pickup Visit
            </Link>
          </div>
        </div>

        {/* Interactive Embedded Map */}
        <div className="rounded-3xl overflow-hidden border border-black/10 shadow-lg bg-white">
          <iframe
            title="Kasmandi Kalan, Malihabad, Lucknow Map"
            src="https://maps.google.com/maps?q=Kasmandi%20Kalan,%20Malihabad,%20Lucknow,%20Uttar%20Pradesh&t=&z=13&ie=UTF8&iwloc=&output=embed"
            className="w-full h-[420px] border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>

        {/* Landmark Filter & Grid */}
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-3xl text-[#0d1b2e]">Key Distances &amp; Drive Times</h2>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => setCat(c)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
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

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((lm) => (
              <div key={lm.name} className="bg-white rounded-2xl border border-black/8 p-5 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#004aad] text-[10px] font-bold uppercase">
                    {lm.category}
                  </span>
                  <span className="text-xs font-bold text-[#004aad]">{lm.driveTime}</span>
                </div>
                <h3 className="font-serif text-2xl text-[#0d1b2e]">{lm.name}</h3>
                <p className="text-xs font-semibold text-[#0d1b2e]/60">{lm.distance} from site gate</p>
                <p className="text-xs text-[#0d1b2e]/70 leading-relaxed">{lm.note}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Investment Corridor Thesis */}
        <div className="rounded-3xl bg-[#0d1b2e] text-white p-8 lg:p-12 grid lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-[#00BFFF] text-xs font-bold uppercase tracking-[0.25em]">
              <TrendingUp className="w-4 h-4" /> Why Malihabad–Hardoi Corridor?
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl leading-tight">
              Positioned Ahead of Lucknow’s Next <em className="italic text-[#00BFFF]">Appreciation Wave</em>
            </h2>
            <p className="text-sm text-white/70 leading-relaxed">
              As core Lucknow land prices cross ₹5,000–₹8,000/sq ft, demand is accelerating outward along the
              widened Hardoi Road (NH-731) and Outer Ring Road (Kisan Path). Early plotted owners capture both
              infrastructure-led capital appreciation and low-entry freehold land security.
            </p>
          </div>
          <div className="space-y-3">
            {[
              "4-lane NH-731 widening driving rapid residential & commercial spillover",
              "Direct ORR connectivity cuts airport & Gomti Nagar transit without city congestion",
              "Malihabad’s clean green orchard belt ensures superior air quality & microclimate",
              "Strong end-user demand from West Lucknow, Hardoi, Sandila & Unnao families",
            ].map((pt) => (
              <div key={pt} className="flex items-start gap-3 rounded-xl bg-white/5 border border-white/10 p-4">
                <CheckCircle2 className="w-4 h-4 text-[#00BFFF] shrink-0 mt-0.5" />
                <span className="text-xs sm:text-sm text-white/85">{pt}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
