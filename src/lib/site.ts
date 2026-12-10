/**
 * Site-wide editable details. Replace the placeholders before launch.
 * Analytics stays off until VITE_ANALYTICS_ID is set — no tracking ID is bundled.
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

export const ANALYTICS_ID: string | undefined = import.meta.env["VITE_ANALYTICS_ID"] as string | undefined;
