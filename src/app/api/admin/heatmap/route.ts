import { NextRequest, NextResponse } from "next/server";
import { cached, heatmapData, posthogConfigured } from "@/lib/posthog-admin";

export const dynamic = "force-dynamic";

const TYPES = new Set(["click", "rageclick", "mousemove", "scrolldepth"]);

/* Faixas de viewport por dispositivo — o painel renderiza o iframe numa
   largura dentro da faixa para as coordenadas relativas baterem */
const VIEWPORTS = {
  desktop: { min: 1280, max: 1920, render: 1440 },
  mobile: { min: 360, max: 430, render: 390 },
} as const;

export async function GET(request: NextRequest) {
  if (!posthogConfigured()) {
    return NextResponse.json({
      configured: false,
      error:
        "Configure POSTHOG_PERSONAL_API_KEY e POSTHOG_PROJECT_ID nas variáveis de ambiente.",
    });
  }

  const params = request.nextUrl.searchParams;
  const type = TYPES.has(params.get("type") ?? "")
    ? (params.get("type") as string)
    : "click";
  const device = params.get("device") === "mobile" ? "mobile" : "desktop";
  const days = params.get("days") === "30" ? "30" : "7";

  const viewport = VIEWPORTS[device];

  // url_pattern com wildcard pega a home com e sem UTMs de campanha
  const urlPattern =
    process.env.NODE_ENV === "production"
      ? "https://usemoema.com.br*"
      : "http://localhost:3000*";

  const key = `heatmap:${type}:${device}:${days}`;

  try {
    const data = await cached(key, 60_000, () =>
      heatmapData({
        type,
        date_from: `-${days}d`,
        url_pattern: urlPattern,
        viewport_width_min: String(viewport.min),
        viewport_width_max: String(viewport.max),
        aggregation: "total_count",
      })
    );

    return NextResponse.json({
      configured: true,
      type,
      device,
      renderWidth: viewport.render,
      results: data.results ?? [],
    });
  } catch (err) {
    console.error("Admin heatmap error:", err);
    return NextResponse.json({
      configured: true,
      error: "Erro ao consultar o heatmap no PostHog.",
      results: [],
    });
  }
}
