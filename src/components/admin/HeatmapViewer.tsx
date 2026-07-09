"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/* ─── Types ─── */
interface HeatmapPoint {
  pointer_relative_x: number; // 0-1 relativo à largura do viewport
  pointer_y: number; // px absoluto do documento (ou do viewport se fixed)
  count: number;
  pointer_target_fixed: boolean;
}

interface ScrollBucket {
  bucket: number; // profundidade em px
  cumulative: number; // quantos chegaram até ali
}

type HeatType = "click" | "rageclick" | "scrolldepth";
type Device = "desktop" | "mobile";

const DEVICE_VIEWPORT: Record<Device, { width: number; height: number }> = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 },
};

const TYPE_LABELS: Record<HeatType, string> = {
  click: "Cliques",
  rageclick: "Cliques de raiva",
  scrolldepth: "Profundidade de rolagem",
};

const MAX_DOC_HEIGHT = 30_000; // sanidade p/ canvas

/* ─── Rampa de cor (azul → ciano → verde → amarelo → vermelho) ─── */
const HEAT_STOPS: [number, number, number][] = [
  [0, 60, 255],
  [0, 200, 255],
  [0, 220, 80],
  [255, 220, 0],
  [255, 40, 0],
];

function lutColor(t: number): [number, number, number] {
  const pos = t * (HEAT_STOPS.length - 1);
  const i = Math.min(Math.floor(pos), HEAT_STOPS.length - 2);
  const f = pos - i;
  const a = HEAT_STOPS[i];
  const b = HEAT_STOPS[i + 1];
  return [
    Math.round(a[0] + (b[0] - a[0]) * f),
    Math.round(a[1] + (b[1] - a[1]) * f),
    Math.round(a[2] + (b[2] - a[2]) * f),
  ];
}

const HEAT_LUT: [number, number, number][] = Array.from({ length: 256 }, (_, i) =>
  lutColor(i / 255)
);

/* ─── Canvas helpers (injetados DENTRO do iframe — mesma origem) ─── */
function getOrCreateCanvas(
  doc: Document,
  id: string,
  position: "absolute" | "fixed",
  width: number,
  height: number
): HTMLCanvasElement {
  let c = doc.getElementById(id) as HTMLCanvasElement | null;
  if (!c) {
    c = doc.createElement("canvas");
    c.id = id;
    doc.body.appendChild(c);
  }
  c.width = width;
  c.height = height;
  Object.assign(c.style, {
    position,
    top: "0",
    left: "0",
    zIndex: "2147483000",
    pointerEvents: "none",
    width: `${width}px`,
    height: `${height}px`,
  });
  return c;
}

function drawHeat(
  target: HTMLCanvasElement,
  points: HeatmapPoint[],
  width: number
) {
  const out = target.getContext("2d");
  if (!out) return;
  out.clearRect(0, 0, target.width, target.height);
  if (points.length === 0) return;

  // Offscreen a 1/4 da resolução: canvas alto demais estoura memória no
  // getImageData; o upscale suavizado dá o blur do heatmap de graça
  const SCALE = 0.25;
  const off = document.createElement("canvas");
  off.width = Math.max(1, Math.ceil(target.width * SCALE));
  off.height = Math.max(1, Math.ceil(target.height * SCALE));
  const ctx = off.getContext("2d");
  if (!ctx) return;

  const max = Math.max(1, ...points.map((p) => p.count));
  const R = (width < 500 ? 18 : 26) * SCALE;

  for (const p of points) {
    const x = p.pointer_relative_x * width * SCALE;
    const y = p.pointer_y * SCALE;
    const a = 0.15 + 0.7 * (Math.log(1 + p.count) / Math.log(1 + max));
    const g = ctx.createRadialGradient(x, y, 0, x, y, R);
    g.addColorStop(0, `rgba(0,0,0,${a})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - R, y - R, R * 2, R * 2);
  }

  // alpha acumulado → rampa de cor
  const img = ctx.getImageData(0, 0, off.width, off.height);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3];
    if (!a) continue;
    const [r, g2, b] = HEAT_LUT[a];
    d[i] = r;
    d[i + 1] = g2;
    d[i + 2] = b;
    d[i + 3] = Math.min(Math.round(a * 1.5), 215);
  }
  ctx.putImageData(img, 0, 0);

  out.imageSmoothingEnabled = true;
  out.drawImage(off, 0, 0, target.width, target.height);
}

/* ─── Componente ─── */
export function HeatmapViewer() {
  const [type, setType] = useState<HeatType>("click");
  const [device, setDevice] = useState<Device>("desktop");
  const [days, setDays] = useState<"7" | "30">("7");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalPoints, setTotalPoints] = useState(0);
  const [scrollBuckets, setScrollBuckets] = useState<ScrollBucket[]>([]);
  const [containerWidth, setContainerWidth] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const pointsRef = useRef<HeatmapPoint[]>([]);
  const redrawTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const viewport = DEVICE_VIEWPORT[device];
  const scale =
    containerWidth > 0 ? Math.min(1, containerWidth / viewport.width) : 1;

  /* Mede o contêiner para escalar o iframe */
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => setContainerWidth(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* Desenha as duas camadas dentro do iframe */
  const redraw = useCallback(() => {
    const iframe = iframeRef.current;
    const doc = iframe?.contentDocument;
    if (!iframe || !doc?.body) return;

    const width = viewport.width;
    const docHeight = Math.min(
      Math.max(
        doc.documentElement?.scrollHeight ?? 0,
        doc.body.scrollHeight,
        viewport.height
      ),
      MAX_DOC_HEIGHT
    );

    const abs = getOrCreateCanvas(doc, "hm-abs", "absolute", width, docHeight);
    const fix = getOrCreateCanvas(doc, "hm-fix", "fixed", width, viewport.height);

    const pts = type === "scrolldepth" ? [] : pointsRef.current;
    drawHeat(abs, pts.filter((p) => !p.pointer_target_fixed), width);
    drawHeat(fix, pts.filter((p) => p.pointer_target_fixed), width);
  }, [type, viewport.width, viewport.height]);

  const scheduleRedraw = useCallback(
    (delay = 200) => {
      if (redrawTimer.current) clearTimeout(redrawTimer.current);
      redrawTimer.current = setTimeout(redraw, delay);
    },
    [redraw]
  );

  /* Busca os dados no PostHog via rota admin */
  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/admin/heatmap?type=${type}&device=${device}&days=${days}`
      );
      if (res.status === 401) {
        setError("Sessão expirada — recarregue a página.");
        return;
      }
      const data = await res.json();
      if (data.error) {
        setError(data.error);
        return;
      }

      const results: Record<string, unknown>[] = data.results ?? [];

      if (type === "scrolldepth") {
        // Parser defensivo — formato menos documentado que o de clicks
        const buckets: ScrollBucket[] = results
          .filter((r) => typeof r.scroll_depth_bucket === "number")
          .map((r) => ({
            bucket: r.scroll_depth_bucket as number,
            cumulative: Number(r.cumulative_count ?? r.bucket_count ?? 0),
          }))
          .sort((a, b) => a.bucket - b.bucket);
        if (results.length > 0 && buckets.length === 0) {
          console.log("Formato inesperado de scrolldepth:", results.slice(0, 3));
        }
        setScrollBuckets(buckets);
        pointsRef.current = [];
        setTotalPoints(buckets.length);
      } else {
        const pts: HeatmapPoint[] = results
          .filter((r) => typeof r.pointer_relative_x === "number")
          .map((r) => ({
            pointer_relative_x: r.pointer_relative_x as number,
            pointer_y: Number(r.pointer_y ?? 0),
            count: Number(r.count ?? 1),
            pointer_target_fixed: Boolean(r.pointer_target_fixed),
          }));
        pointsRef.current = pts;
        setScrollBuckets([]);
        setTotalPoints(pts.reduce((acc, p) => acc + p.count, 0));
      }

      scheduleRedraw(100);
    } catch {
      setError("Erro ao carregar o heatmap.");
    } finally {
      setLoading(false);
    }
  }, [type, device, days, scheduleRedraw]);

  useEffect(() => {
    load();
  }, [load]);

  /* Redesenha quando o iframe carrega e quando o conteúdo muda de altura
     (pin-spacers do GSAP, imagens) */
  const onIframeLoad = useCallback(() => {
    scheduleRedraw(300);
    // Pin-spacers e fontes entram depois do load
    setTimeout(redraw, 1500);

    const doc = iframeRef.current?.contentDocument;
    if (doc?.body) {
      const ro = new ResizeObserver(() => scheduleRedraw(500));
      ro.observe(doc.body);
    }
  }, [redraw, scheduleRedraw]);

  const maxCumulative = Math.max(1, ...scrollBuckets.map((b) => b.cumulative));
  const maxBucket = Math.max(1, ...scrollBuckets.map((b) => b.bucket));

  const toggleBtn = (active: boolean) =>
    `px-4 py-2 text-xs font-medium tracking-[0.08em] uppercase border transition-all duration-300 cursor-pointer ${
      active
        ? "border-white bg-white/8 text-white"
        : "border-white/10 text-white/40 hover:border-white/25 hover:text-white/60"
    }`;

  return (
    <div>
      {/* Controles */}
      <div className="flex flex-wrap items-center gap-6 mb-8">
        <div className="flex">
          {(Object.keys(TYPE_LABELS) as HeatType[]).map((t) => (
            <button key={t} onClick={() => setType(t)} className={toggleBtn(type === t)}>
              {TYPE_LABELS[t]}
            </button>
          ))}
        </div>
        <div className="flex">
          <button
            onClick={() => setDevice("desktop")}
            className={toggleBtn(device === "desktop")}
          >
            Desktop
          </button>
          <button
            onClick={() => setDevice("mobile")}
            className={toggleBtn(device === "mobile")}
          >
            Celular
          </button>
        </div>
        <div className="flex">
          <button onClick={() => setDays("7")} className={toggleBtn(days === "7")}>
            7 dias
          </button>
          <button onClick={() => setDays("30")} className={toggleBtn(days === "30")}>
            30 dias
          </button>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="text-xs font-medium tracking-[0.08em] uppercase text-white/40 hover:text-white transition-colors cursor-pointer disabled:opacity-40"
        >
          {loading ? "Carregando…" : "↻ Atualizar"}
        </button>
      </div>

      {error && (
        <p className="text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded px-4 py-3 mb-6">
          {error}
        </p>
      )}

      {!error && !loading && totalPoints === 0 && (
        <p className="text-sm text-white/30 mb-6">
          Sem dados ainda para esse filtro — os pontos aparecem conforme os
          visitantes usam o site.
        </p>
      )}

      {type === "scrolldepth" ? (
        /* Profundidade de rolagem: quantos % chegaram até cada trecho */
        <div className="max-w-2xl space-y-3">
          {scrollBuckets.length === 0 && !loading && (
            <p className="text-body text-white/30">
              Sem dados de rolagem para esse filtro.
            </p>
          )}
          {scrollBuckets.map((b) => {
            const pctChegou = Math.round((b.cumulative / maxCumulative) * 100);
            const [r, g, bl] = HEAT_LUT[Math.round((pctChegou / 100) * 255)];
            return (
              <div key={b.bucket} className="flex items-center gap-4">
                <span className="text-xs text-white/30 w-28 tabular-nums flex-shrink-0">
                  {Math.round((b.bucket / maxBucket) * 100)}% da página
                </span>
                <div className="h-3 flex-1 bg-white/8 overflow-hidden">
                  <div
                    className="h-full transition-all duration-700"
                    style={{
                      width: `${pctChegou}%`,
                      backgroundColor: `rgb(${r},${g},${bl})`,
                    }}
                  />
                </div>
                <span className="text-xs text-white/50 w-20 text-right tabular-nums flex-shrink-0">
                  {pctChegou}% chegou
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        /* Cliques/rageclicks: iframe da LP com overlay de calor */
        <div ref={containerRef}>
          <p className="text-xs text-white/20 mb-4">
            A página abaixo é o site real — role dentro dela para ver o calor em
            cada seção. {totalPoints > 0 && `${totalPoints} interações no filtro.`}
          </p>
          <div
            className={device === "mobile" ? "flex justify-center" : ""}
            style={{
              height: viewport.height * scale,
              overflow: "hidden",
            }}
          >
            <iframe
              ref={iframeRef}
              src="/"
              title="Heatmap da landing page"
              onLoad={onIframeLoad}
              className="border border-white/10 bg-white"
              style={{
                width: viewport.width,
                height: viewport.height,
                transform: `scale(${scale})`,
                transformOrigin: "top left",
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
