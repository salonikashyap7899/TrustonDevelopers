import { useEffect, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { ThemeToggle, useTheme } from "@/components/ThemeProvider";

const leftLinks = [
  { label: "Kasmandi Kalan", to: "/kasmandi-kalan" },
  { label: "Projects", to: "/project" },
  { label: "About", to: "/about-us" },
] as const;

const rightLinks = [
  { label: "Blog", to: "/blog" },
  { label: "Plot selling", to: "/plot-selling" },
  { label: "Contact", to: "/contact" },
] as const;

const mobileLinks = [
  { label: "Home", to: "/" },
  { label: "Kasmandi Kalan", to: "/kasmandi-kalan" },
  { label: "Projects", to: "/project" },
  { label: "About", to: "/about-us" },
  { label: "Blog", to: "/blog" },
  { label: "Plot selling", to: "/plot-selling" },
  { label: "Contact", to: "/contact" },
] as const;

function BrandLogo({ isDark }: { isDark: boolean }) {
  const trustColor = isDark ? "#f8fbff" : "#0d1b2e";
  const accentColor = isDark ? "#00BFFF" : "#004aad";

  return (
    <svg
      viewBox="0 0 185 44"
      className="h-[26px] md:h-[28px] w-auto block"
      role="img"
      aria-label="TrustOn Developers"
    >
      <text
        x="2"
        y="35"
        fill={trustColor}
        fontFamily="Inter, system-ui, sans-serif"
        fontWeight="900"
        fontSize="28"
        letterSpacing="1.5"
      >
        TRUST
      </text>
      <path
        d="M126 14 L139 4 L152 14"
        fill="none"
        stroke={accentColor}
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x="119"
        y="35"
        fill={accentColor}
        fontFamily="Inter, system-ui, sans-serif"
        fontWeight="900"
        fontSize="28"
        letterSpacing="1"
      >
        ON
      </text>
    </svg>
  );
}

export function SobhaStyleNav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { theme } = useTheme();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        setScrolled(window.scrollY > 18);
        frame = 0;
      });
    };

    update();
    window.addEventListener("scroll", update, { passive: true });

    return () => {
      window.removeEventListener("scroll", update);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const closeMenu = () => setOpen(false);

  return (
    <>
      <header className={`site-nav ${scrolled ? "site-nav-scrolled" : ""}`}>
        <div className="site-nav-inner site-nav-inner-centered">
          <nav className="site-nav-left" aria-label="Primary navigation">
            {leftLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="site-nav-link"
                activeProps={{ className: "site-nav-link is-active" }}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <Link to="/" className="site-nav-brand" aria-label="TrustOn Developers home">
            <BrandLogo isDark={theme === "dark"} />
          </Link>

          <nav className="site-nav-right" aria-label="Business navigation">
            {rightLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="site-nav-link"
                activeProps={{ className: "site-nav-link is-active" }}
              >
                {link.label}
              </Link>
            ))}
            <ThemeToggle compact />
            <Link to="/contact" className="site-nav-cta">
              Enquire
            </Link>
          </nav>

          <div className="site-nav-mobile-actions">
            <ThemeToggle compact />
            <button
              type="button"
              className="site-nav-menu-button"
              aria-label={open ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={open}
              aria-controls="truston-mobile-navigation"
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      <div
        id="truston-mobile-navigation"
        className={`site-nav-drawer ${open ? "is-open" : ""}`}
        aria-hidden={!open}
      >
        <nav className="site-nav-mobile-links" aria-label="Mobile navigation">
          {mobileLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              tabIndex={open ? 0 : -1}
              onClick={closeMenu}
              className="site-nav-mobile-link"
              activeProps={{ className: "site-nav-mobile-link is-active" }}
            >
              {link.label}
              <span aria-hidden="true">↗</span>
            </Link>
          ))}
        </nav>

        <div className="site-nav-mobile-footer">
          <div className="site-nav-appearance">
            <span>Appearance</span>
            <ThemeToggle />
          </div>
          <Link to="/contact" onClick={closeMenu} className="site-nav-mobile-cta">
            Enquire now
          </Link>
          <a href="tel:+919616061166" className="site-nav-mobile-phone">
            +91 96160-61166
          </a>
          <p>TrustOn Developers · Lucknow</p>
        </div>
      </div>
    </>
  );
}
