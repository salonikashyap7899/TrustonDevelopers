import { createFileRoute } from "@tanstack/react-router";
import { KASMANDI_PROJECT } from "@/data/kasmandi";
import { KasmandiSubNav } from "@/components/kasmandi/KasmandiSubNav";
import { LeadCaptureForm } from "@/components/kasmandi/LeadCaptureForm";
import { Car, Video, FileCheck2, MapPin, Phone, Clock } from "lucide-react";

export const Route = createFileRoute("/kasmandi-kalan/site-visit")({
  validateSearch: (search: Record<string, unknown>) => ({
    plot: typeof search.plot === "string" ? search.plot : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Book a Site Visit | Kasmandi Kalan, Malihabad, Lucknow" },
      {
        name: "description",
        content:
          "Schedule a complimentary in-person site visit with pickup or a live WhatsApp video tour of Kasmandi Kalan Enclave, Lucknow.",
      },
    ],
  }),
  component: SiteVisitPage,
});

function SiteVisitPage() {
  const { plot } = Route.useSearch();

  return (
    <div className="bg-[#f4f7fc] text-[#0d1b2e] min-h-screen pt-[96px] lg:pt-[120px]">
      <KasmandiSubNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <p className="text-[11px] uppercase tracking-[0.35em] text-[#004aad] font-bold">
              Complimentary Tour
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl text-[#0d1b2e] leading-tight">
              Book Your <em className="italic text-[#004aad]">Site Visit</em>
            </h1>
            <p className="text-sm text-[#0d1b2e]/70 leading-relaxed">
              Walk the 40 ft main boulevard, inspect live plot demarcations, review Jila Panchayat &amp; title documentation on-site — or take a live guided video tour from anywhere in India.
            </p>
          </div>

          <div className="space-y-3">
            {[
              { icon: Car, title: "Free Pickup & Drop", desc: "Available from Dubagga Chauraha, Hardoi Road & select West Lucknow points." },
              { icon: Video, title: "Live Video Tour Option", desc: "Outstation & NRI buyers can tour any specific plot live over WhatsApp video." },
              { icon: FileCheck2, title: "On-Site Legal Desk", desc: "Inspect approved layout maps, title deeds & mutation records during your visit." },
            ].map((item) => (
              <div key={item.title} className="bg-white rounded-2xl border border-black/8 p-4 flex items-start gap-3.5 shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#004aad] flex items-center justify-center shrink-0">
                  <item.icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0d1b2e]">{item.title}</h3>
                  <p className="text-xs text-[#0d1b2e]/65 mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-[#0d1b2e] text-white p-5 space-y-2.5 text-xs">
            <p className="flex items-start gap-2.5 text-white/80">
              <MapPin className="w-4 h-4 text-[#00BFFF] shrink-0 mt-0.5" />
              {KASMANDI_PROJECT.address}
            </p>
            <p className="flex items-center gap-2.5 text-white/80">
              <Clock className="w-4 h-4 text-[#00BFFF] shrink-0" />
              Open Daily: 9:00 AM – 6:30 PM (Sunday Visits Welcome)
            </p>
            <p className="flex items-center gap-2.5 text-white/80">
              <Phone className="w-4 h-4 text-[#00BFFF] shrink-0" />
              Direct Visit Desk: {KASMANDI_PROJECT.phoneNumber}
            </p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <LeadCaptureForm
            projectId={KASMANDI_PROJECT.id}
            projectName={KASMANDI_PROJECT.name}
            defaultPlotCode={plot || ""}
            defaultSource="site_visit_booking"
            whatsappNumber={KASMANDI_PROJECT.whatsappNumber}
            showVisitSchedule
            heading={plot ? `Book Visit for Plot ${plot}` : "Schedule Your Visit"}
            subtitle="Instant slot request · Confirmed by your dedicated advisor via call & WhatsApp."
          />
        </div>
      </div>
    </div>
  );
}
