import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useLocation,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { SobhaStyleNav } from "@/components/SobhaStyleNav";
import { SiteFooter } from "@/components/SiteFooter";
import { ThemeProvider } from "@/components/ThemeProvider";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { ScrollProgressBar } from "@/components/ScrollProgressBar";
import { ConsultationModal } from "@/components/ConsultationModal";
import { getSiteContentBlocks } from "@/lib/content.functions";
import { PreloadedContentContext, type ContentBlock } from "@/hooks/usePageContent";
import { useEffect } from "react";

import appCss from "../styles.css?url";
import sobhaAnimationsCss from "../styles/sobha-animations.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong. Try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "TrustOn — Premium Real Estate & Luxury Living" },
      {
        name: "description",
        content: "Prime Estate by TrustOn — Jila Panchayat approved luxury township in Lucknow.",
      },
      { name: "author", content: "TrustOn Developers" },
      { property: "og:title", content: "TrustOn — Own the Ground. Build the Legacy." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "stylesheet", href: sobhaAnimationsCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "preconnect", href: "https://images.unsplash.com", crossOrigin: "anonymous" },
      { rel: "preconnect", href: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500&family=Inter:wght@300;400;500&family=Playfair+Display:ital,wght@0,400;0,700;1,400&display=swap",
      },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
    ],
  }),
  // Load all site content on the server (service-role, bypasses RLS and does
  // not depend on browser env) so saved admin edits render on every page load.
  loader: async () => {
    try {
      const blocks = (await getSiteContentBlocks()) as Array<{ key?: string; data?: ContentBlock }>;
      const content: Record<string, ContentBlock> = {};
      for (const b of blocks) {
        if (b?.key) content[b.key] = (b.data ?? {}) as ContentBlock;
      }
      return { content };
    } catch {
      return { content: {} as Record<string, ContentBlock> };
    }
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: `try {
              const isAdmin = window.location.pathname.startsWith("/admin");
              const saved = localStorage.getItem("truston-theme");
              const theme = !isAdmin && saved === "dark" ? "dark" : "light";
              document.body.dataset.theme = theme;
              document.documentElement.style.colorScheme = theme;
            } catch {
              document.body.dataset.theme = "light";
              document.documentElement.style.colorScheme = "light";
            }`,
          }}
        />
        {children}
        <Scripts />
      </body>
    </html>
  );
}


function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const { content } = Route.useLoaderData();
  const location = useLocation();
  const isAdmin = location.pathname.startsWith("/admin");

  // Keep the public-site appearance preference from leaking into the admin UI
  // when the user navigates between public and admin routes in one session.
  useEffect(() => {
    if (isAdmin) {
      delete document.body.dataset.theme;
      document.documentElement.style.colorScheme = "light";
      return;
    }

    const theme = window.localStorage.getItem("truston-theme") === "dark" ? "dark" : "light";
    document.body.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  }, [isAdmin]);

  // Use native scrolling for route changes. Removing the perpetual Lenis RAF
  // loop keeps the main thread free for image decoding and page interactions.
  useEffect(() => {
    if (isAdmin) return;
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [location.pathname, isAdmin]);

  if (isAdmin) {
    return (
      <QueryClientProvider client={queryClient}>
        <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
        <Outlet />
      </QueryClientProvider>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <PreloadedContentContext.Provider value={content}>
        <ThemeProvider>
          <ScrollProgressBar />
          <SobhaStyleNav />
          <main className="min-h-screen">
            <Outlet />
          </main>
          <SiteFooter />
          <WhatsAppButton />
          <ConsultationModal />
        </ThemeProvider>
      </PreloadedContentContext.Provider>
    </QueryClientProvider>
  );
}
