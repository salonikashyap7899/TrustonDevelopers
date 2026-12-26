import { useEffect, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeProvider";

const leftLinks = [
  { label: "About", to: "/about-us" },
  { label: "Projects", to: "/project" },
  { label: "Blog", to: "/blog" },
] as const;

const rightLinks = [
  { label: "Plot selling", to: "/plot-selling" },
  { label: "Contact", to: "/contact" },
] as const;

const mobileLinks = [
  { label: "Home", to: "/" },
  ...leftLinks,
  ...rightLinks,
] as const;

export function SobhaStyleNav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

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
            <img src="/logo-trimmed.png" alt="TrustOn Developers" />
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
