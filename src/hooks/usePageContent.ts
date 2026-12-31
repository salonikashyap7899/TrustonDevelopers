import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type ContentBlock = {
  eyebrow?: string;
  title?: string;
  title_accent?: string;
  subtitle?: string;
  image_url?: string;
  video_url?: string;
  [k: string]: unknown;
};

// Content preloaded on the server (SSR) via the service-role client, keyed by
// content key. This makes the live site render saved edits on every page load
// even if the browser can't reach Supabase directly (e.g. missing client env
// vars or RLS). The client hook below still layers realtime/polling on top for
// instant live updates when the browser connection is available.
export const PreloadedContentContext = createContext<Record<string, ContentBlock>>({});

const POLL_INTERVAL = 30000; // Reduced polling frequency for better performance

// Global cache to prevent duplicate subscriptions
const subscriptionCache = new Map<string, Promise<void>>();

export function usePageContent(key: string, fallback: ContentBlock = {}): ContentBlock {
  // Seed from server-preloaded content so the DB value renders immediately
  // (SSR + first client render), independent of the browser Supabase client.
  const preloaded = useContext(PreloadedContentContext);
  const [data, setData] = useState<ContentBlock>(() => ({
    ...fallback,
    ...(preloaded[key] as ContentBlock | undefined),
  }));
  const cancelRef = useRef(false);
  const fallbackRef = useRef(fallback);
  fallbackRef.current = fallback;

  // Monotonically-increasing version counter.
  // Realtime updates bump this; poll results are discarded if their
  // version is older than the current one.
  const versionRef = useRef(0);
  const lastRealtimeRef = useRef(0);
  const pollTimerRef = useRef<NodeJS.Timeout | null>(null);

  const fetchContent = useCallback(
    async (requestVersion: number) => {
      try {
        const { data: row, error } = await supabase
          .from("site_content")
          .select("data")
          .eq("key", key)
          .maybeSingle();

        if (cancelRef.current) return;
        if (error) {
          console.warn(`[usePageContent] Error fetching ${key}:`, error);
          return;
        }

        // Discard if a newer update (Realtime or later poll) already arrived
        if (requestVersion < versionRef.current) return;

        if (row?.data) {
          versionRef.current = requestVersion;
          setData({ ...fallbackRef.current, ...(row.data as ContentBlock) });
        }
      } catch (e) {
        console.warn(`[usePageContent] Exception fetching ${key}:`, e);
      }
    },
    [key],
  );

  const hasPreloaded = Object.prototype.hasOwnProperty.call(preloaded, key);

  useEffect(() => {
    cancelRef.current = false;
    versionRef.current = 0;
    lastRealtimeRef.current = 0;

    // Only fetch immediately on mount if SSR did not already preload this block
    if (!hasPreloaded) {
      const initialVersion = ++versionRef.current;
      fetchContent(initialVersion);
    }

    // Gentle background refresh only when tab is visible (avoids 15+ simultaneous WS channels)
    pollTimerRef.current = setInterval(() => {
      if (cancelRef.current || document.hidden) return;
      const v = ++versionRef.current;
      fetchContent(v);
    }, 60_000);

    return () => {
      cancelRef.current = true;
      if (pollTimerRef.current) clearInterval(pollTimerRef.current);
    };
  }, [key, fetchContent, hasPreloaded]);
  
  return data;
}
