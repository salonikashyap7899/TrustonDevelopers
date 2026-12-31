import { Link, useLocation } from "@tanstack/react-router";
import { Map, MapPin, Images, Calendar, Compass } from "lucide-react";

const TABS = [
  { label: "Overview", to: "/kasmandi-kalan", icon: Compass },
  { label: "Master Plan & Plots", to: "/kasmandi-kalan/master-plan", icon: Map },
  { label: "Location & Connectivity", to: "/kasmandi-kalan/location", icon: MapPin },
  { label: "Gallery & Videos", to: "/kasmandi-kalan/gallery", icon: Images },
  { label: "Book Site Visit", to: "/kasmandi-kalan/site-visit", icon: Calendar },
] as const;

export function KasmandiSubNav() {
  const { pathname } = useLocation();

  return (
    <div className="sticky top-[62px] lg:top-[76px] z-40 bg-[var(--nav-bg)] backdrop-blur-xl border-b border-[var(--nav-border)] shadow-sm transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 overflow-x-auto">
        <div className="flex items-center gap-1.5 sm:gap-2 py-2.5 min-w-max">
          {TABS.map((t) => {
            const active =
              t.to === "/kasmandi-kalan"
                ? pathname === "/kasmandi-kalan" || pathname === "/kasmandi-kalan/"
                : pathname.startsWith(t.to);
            const Icon = t.icon;
            return (
              <Link
                key={t.to}
                to={t.to}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all duration-300 whitespace-nowrap ${
                  active
                    ? "bg-[#004aad] text-white shadow-[0_6px_20px_-6px_rgba(0,74,173,0.65)]"
                    : "text-[var(--foreground)]/80 hover:bg-[var(--surface-soft)] hover:text-[var(--luxe-blue)]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
