import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { KASMANDI_PROJECT, type PlotRecord } from "@/data/kasmandi";
import { getPublicCatalog } from "@/lib/platform.functions";
import { KasmandiSubNav } from "@/components/kasmandi/KasmandiSubNav";
import { InteractiveMasterPlan } from "@/components/kasmandi/InteractiveMasterPlan";
import { LeadCaptureForm } from "@/components/kasmandi/LeadCaptureForm";
import { X } from "lucide-react";

export const Route = createFileRoute("/kasmandi-kalan/master-plan")({
  head: () => ({
    meta: [
      { title: "Interactive Master Plan & Plot Inventory | Kasmandi Kalan, Lucknow" },
      {
        name: "description",
        content:
          "Live plot-wise inventory and interactive SVG master plan for Kasmandi Kalan Enclave, Malihabad, Lucknow. Check sizes, dimensions, rate/sqft, PLC, and availability.",
      },
    ],
  }),
  loader: async () => {
    const data = await getPublicCatalog();
    const project = data.projects.find((p) => p.slug === "kasmandi-kalan") ?? KASMANDI_PROJECT;
    const plots = data.plots.filter((p) => p.projectId === project.id);
    return { project, plots };
  },
  component: MasterPlanPage,
});

function MasterPlanPage() {
  const { project, plots } = Route.useLoaderData();
  const [enquirePlot, setEnquirePlot] = useState<PlotRecord | null>(null);

  return (
    <div className="kk-surface-page min-h-screen pt-[88px] lg:pt-[100px]">
      <KasmandiSubNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.35em] text-emerald-700 font-bold">
              High Priority Feature · Live Plot Inventory
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl text-[#0d1b2e] mt-1">
              Interactive <em className="italic text-[#004aad]">Master Plan</em>
            </h1>
            <p className="text-sm text-[#0d1b2e]/75 mt-2 max-w-2xl">
              Explore plot-wise availability using zoom and pan controls: Green (Available), Yellow (On Hold), Blue (Booked), and Red (Sold). Toggle 3D View or Plot List anytime, and click any plot for price breakup and booking enquiry.
            </p>
          </div>
          <span className="text-xs font-semibold px-4 py-2 rounded-full bg-white border border-black/10 text-[#0d1b2e] shadow-xs">
            Updated live · {plots.length} Plots across 4 Blocks
          </span>
        </div>

        <InteractiveMasterPlan
          plots={plots}
          projectName={project.name}
          whatsappNumber={project.whatsappNumber}
          onEnquirePlot={(plot) => setEnquirePlot(plot)}
        />
      </div>

      {/* Enquiry Modal for Selected Plot */}
      {enquirePlot && (
        <div
          className="fixed inset-0 z-[9990] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setEnquirePlot(null)}
        >
          <div
            className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setEnquirePlot(null)}
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white border border-black/15 flex items-center justify-center text-[#0d1b2e] hover:bg-[#004aad] hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
            <LeadCaptureForm
              projectId={project.id}
              projectName={project.name}
              defaultPlotCode={enquirePlot.plotCode}
              defaultSource="master_plan_modal"
              whatsappNumber={project.whatsappNumber}
              heading={`Request Hold — Plot ${enquirePlot.plotCode}`}
              subtitle={`${enquirePlot.blockName} · ${enquirePlot.sizeSqft} sq ft (${enquirePlot.dimensions}) · ${enquirePlot.facing} Facing`}
            />
          </div>
        </div>
      )}
    </div>
  );
}
