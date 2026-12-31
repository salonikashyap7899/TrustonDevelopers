import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Moon, Sun } from "lucide-react";

export type SiteTheme = "light" | "dark";

type ThemeContextValue = {
  theme: SiteTheme;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function applyTheme(theme: SiteTheme) {
  if (typeof document === "undefined") return;

  document.body.dataset.theme = theme;
  document.documentElement.dataset.theme = theme;
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.style.colorScheme = theme;

  try {
    window.localStorage.setItem("truston-theme", theme);
  } catch {
    // The theme still works for this session when storage is unavailable.
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  // Keep the server and first client render identical. RootShell sets the
  // stored theme before stylesheets are applied to avoid a light/dark flash.
  const [theme, setTheme] = useState<SiteTheme>("light");

  useEffect(() => {
    const initial: SiteTheme =
      document.body.dataset.theme === "dark" ||
      document.documentElement.dataset.theme === "dark"
        ? "dark"
        : "light";
    applyTheme(initial);
    setTheme(initial);
  }, []);

  const toggleTheme = useCallback(() => {
    const nextTheme: SiteTheme = theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    setTheme(nextTheme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }
  return context;
}

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme, toggleTheme } = useTheme();
  const nextLabel = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      type="button"
      className={`site-theme-toggle ${compact ? "site-theme-toggle-compact" : ""}`}
      onClick={toggleTheme}
      aria-label={nextLabel}
      aria-pressed={theme === "dark"}
      title={nextLabel}
    >
      {theme === "dark" ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
      <span>{theme === "dark" ? "Light" : "Dark"}</span>
    </button>
  );
}
