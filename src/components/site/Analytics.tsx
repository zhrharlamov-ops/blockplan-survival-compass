import { useEffect } from "react";

import { ANALYTICS_API_HOST, ANALYTICS_ID } from "@/lib/site";

/**
 * Anonymous PostHog pageview analytics.
 *
 * Stays completely inert until an analytics ID is configured: the posthog-js
 * module is never even fetched otherwise, so no tracking code reaches the bundle.
 */
export function Analytics() {
  useEffect(() => {
    const id = ANALYTICS_ID;
    if (!id) return;

    let cancelled = false;

    void import("posthog-js")
      .then((mod) => {
        if (cancelled) return;

        mod.default.init(id, {
          api_host: ANALYTICS_API_HOST,
          // The official SDK captures the initial pageview and pathname changes
          // made by the SPA router. No additional manual pageview calls needed.
          capture_pageview: "history_change",
          capture_pageleave: false,
          autocapture: false,
          person_profiles: "never",
          persistence: "localStorage",
          disable_session_recording: true,
          disable_surveys: true,
          respect_dnt: true,
        });
      })
      .catch(() => {
        // Analytics must never break the site.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
