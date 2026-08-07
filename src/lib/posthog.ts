import posthog from "posthog-js";

export type CtaOrigem =
  | "hero"
  | "header"
  | "mobile_menu"
  | "location"
  | "amenities";

const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim();

/**
 * Captura um evento no PostHog. No-op sem key, em SSR ou dentro de iframe
 * (o /admin-lp embeda a LP para o heatmap). Nunca enviar PII nas properties —
 * só labels, flags e nomes de campos.
 */
export function capture(event: string, properties?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  if (!POSTHOG_KEY) return;
  if (window.self !== window.top) return;
  posthog.capture(event, properties);
}
