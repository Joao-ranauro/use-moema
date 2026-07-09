import posthog from "posthog-js";

const key = process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim();

// O painel /admin-lp embeda a própria LP num iframe para desenhar o heatmap —
// inicializar o PostHog lá dentro poluiria as métricas com visitas nossas.
const inIframe = typeof window !== "undefined" && window.self !== window.top;

if (key && !inIframe) {
  posthog.init(key, {
    api_host: "/ingest",
    ui_host: "https://us.posthog.com",
    defaults: "2025-05-24",
    capture_pageleave: true, // necessário p/ duração de sessão (tempo no site)
    capture_heatmaps: true,
    rageclick: true,
    person_profiles: "identified_only",
    session_recording: {
      maskAllInputs: true, // nunca gravar nome/email/telefone digitados
    },
  });
}
