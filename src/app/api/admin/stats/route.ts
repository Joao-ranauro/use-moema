import { NextResponse } from "next/server";
import {
  cached,
  hogql,
  posthogConfigured,
  posthogProjectId,
} from "@/lib/posthog-admin";

export const dynamic = "force-dynamic";

const CUSTOM_EVENTS = [
  "cta_interesse_click",
  "modal_aberto",
  "modal_step_completo",
  "modal_abandonado",
  "lead_enviado",
  "lead_erro",
];

/* Q1 — ao vivo + visitantes + pageviews (janela máxima de 30 dias) */
const Q_GERAL = `
SELECT
  uniqIf(distinct_id, timestamp >= now() - INTERVAL 5 MINUTE)                       AS ao_vivo,
  uniqIf(distinct_id, event = '$pageview' AND timestamp >= toStartOfDay(now()))     AS visitantes_hoje,
  uniqIf(distinct_id, event = '$pageview' AND timestamp >= now() - INTERVAL 7 DAY)  AS visitantes_7d,
  uniqIf(distinct_id, event = '$pageview')                                          AS visitantes_30d,
  countIf(event = '$pageview' AND timestamp >= toStartOfDay(now()))                 AS pageviews_hoje,
  countIf(event = '$pageview' AND timestamp >= now() - INTERVAL 7 DAY)              AS pageviews_7d,
  countIf(event = '$pageview')                                                      AS pageviews_30d
FROM events
WHERE timestamp >= now() - INTERVAL 30 DAY
`;

/* Q2 — tempo médio no site (requer capture_pageleave no client) */
const Q_DURACAO = `
SELECT round(avg($session_duration)) AS duracao_media_seg
FROM sessions
WHERE $start_timestamp >= now() - INTERVAL 7 DAY
`;

/* Q3 — eventos customizados: CTA por origem + funil do formulário */
const Q_EVENTOS = `
SELECT
  event,
  coalesce(toString(properties.origem), toString(properties.step), '') AS dim,
  count() AS total
FROM events
WHERE timestamp >= now() - INTERVAL 30 DAY
  AND event IN (${CUSTOM_EVENTS.map((e) => `'${e}'`).join(",")})
GROUP BY event, dim
ORDER BY event, dim
`;

async function fetchStats() {
  const [geral, duracao, eventos] = await Promise.all([
    hogql(Q_GERAL),
    hogql(Q_DURACAO),
    hogql(Q_EVENTOS),
  ]);

  const g = (geral[0] ?? []) as number[];
  const duracaoMediaSeg = Number((duracao[0] ?? [])[0] ?? 0) || 0;

  const cta: { origem: string; total: number }[] = [];
  const funil = {
    modalAberto: 0,
    stepCompleto: {} as Record<string, number>,
    leadEnviado: 0,
    leadErro: 0,
    abandonadoPorStep: {} as Record<string, number>,
  };

  for (const row of eventos) {
    const [event, dimRaw, totalRaw] = row as [string, string, number];
    const dim = String(dimRaw ?? "");
    const total = Number(totalRaw) || 0;
    switch (event) {
      case "cta_interesse_click":
        cta.push({ origem: dim || "desconhecida", total });
        break;
      case "modal_aberto":
        funil.modalAberto += total;
        break;
      case "modal_step_completo":
        funil.stepCompleto[dim] = (funil.stepCompleto[dim] ?? 0) + total;
        break;
      case "modal_abandonado":
        funil.abandonadoPorStep[dim] =
          (funil.abandonadoPorStep[dim] ?? 0) + total;
        break;
      case "lead_enviado":
        funil.leadEnviado += total;
        break;
      case "lead_erro":
        funil.leadErro += total;
        break;
    }
  }

  cta.sort((a, b) => b.total - a.total);

  return {
    configured: true,
    atualizadoEm: new Date().toISOString(),
    aoVivo: Number(g[0]) || 0,
    kpis: {
      visitantes: {
        hoje: Number(g[1]) || 0,
        d7: Number(g[2]) || 0,
        d30: Number(g[3]) || 0,
      },
      pageviews: {
        hoje: Number(g[4]) || 0,
        d7: Number(g[5]) || 0,
        d30: Number(g[6]) || 0,
      },
      duracaoMediaSeg,
    },
    cta,
    funil,
    replaysUrl: `https://us.posthog.com/project/${posthogProjectId()}/replay/home`,
  };
}

export async function GET() {
  if (!posthogConfigured()) {
    return NextResponse.json({
      configured: false,
      error:
        "Configure POSTHOG_PERSONAL_API_KEY e POSTHOG_PROJECT_ID nas variáveis de ambiente (.env.local e Vercel).",
    });
  }

  try {
    const data = await cached("admin-stats", 30_000, fetchStats);
    return NextResponse.json(data);
  } catch (err) {
    console.error("Admin stats error:", err);
    return NextResponse.json({
      configured: true,
      error: "Erro ao consultar o PostHog. Tentando de novo em 30s.",
    });
  }
}
