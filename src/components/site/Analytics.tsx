import { useEffect } from "react";
import { useRouter } from "@tanstack/react-router";

import { ANALYTICS_API_HOST, ANALYTICS_ID } from "@/lib/site";

type PostHogClient = typeof import("posthog-js").default;

/**
 * PostHog browser analytics.
 *
 * Stays completely inert until an analytics ID is configured: the posthog-js
 * module is never even fetched otherwise, so no tracking code reaches the bundle.
 */
export function Analytics() {
  const router = useRouter();

  useEffect(() => {
    const id = ANALYTICS_ID;
    if (!id) return;

    let cancelled = false;
    let posthog: PostHogClient | null = null;

    void import("posthog-js")
      .then((mod) => {
        if (cancelled) return;
        posthog = mod.default;
        posthog.init(id, {
          api_host: ANALYTICS_API_HOST,
          // The SPA reports its own pageviews below, so PostHog must not add a
          // second one on init.
          capture_pageview: false,
          persistence: "localStorage",
        });
        posthog.capture("$pageview", { $current_url: window.location.href });
      })
      .catch(() => {
        // Analytics must never break the site.
      });

    let lastUrl = window.location.href;
    const unsubscribe = router.subscribe("onResolved", () => {
      const url = window.location.href;
      if (url === lastUrl) return;
      lastUrl = url;
      posthog?.capture("$pageview", { $current_url: url });
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [router]);

  return null;
}
