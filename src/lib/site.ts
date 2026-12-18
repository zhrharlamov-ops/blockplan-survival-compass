/**
 * Site-wide editable details. Replace the placeholders before launch.
 * Analytics stays off until an analytics ID is available — no tracking ID is bundled.
 */
export const SITE = {
  name: "BlockPlan",
  tagline: "Калькуляторы и гайды для выживания в Minecraft Java",
  ownerName: "[Имя владельца или название проекта — заполните]",
  contactEmail: "[email для связи — заполните]",
  jurisdiction: "[Страна / юрисдикция — заполните]",
  updated: "10 декабря 2026",
  gameVersion: "Java Edition 1.21",
};

/**
 * PostHog project API key (`phc_...`).
 *
 * Reads VITE_ANALYTICS_ID first so the site keeps its own editable knob, then
 * falls back to the key the PostHog connector syncs into the project. When
 * neither is set, analytics stays completely off.
 */
export const ANALYTICS_ID: string | undefined =
  (import.meta.env["VITE_ANALYTICS_ID"] as string | undefined) ??
  (import.meta.env["VITE_LOVABLE_CONNECTOR_POSTHOG_API_KEY"] as string | undefined);

/**
 * PostHog ingest host. EU Cloud by default; set VITE_ANALYTICS_REGION=us (or
 * let the connector report `us`) to switch without touching the code.
 */
export const ANALYTICS_API_HOST =
  ((import.meta.env["VITE_ANALYTICS_REGION"] ??
    import.meta.env["VITE_LOVABLE_CONNECTOR_POSTHOG_REGION"]) as string | undefined) === "us"
    ? "https://us.i.posthog.com"
    : "https://eu.i.posthog.com";
