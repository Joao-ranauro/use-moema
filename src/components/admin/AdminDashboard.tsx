"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { HeatmapViewer } from "./HeatmapViewer";

/* ─── Types (contrato de /api/admin/stats) ─── */
interface Stats {
  configured: boolean;
  error?: string;
  atualizadoEm?: string;
  aoVivo?: number;
  kpis?: {
    visitantes: { hoje: number; d7: number; d30: number };
    pageviews: { hoje: number; d7: number; d30: number };
    duracaoMediaSeg: number;
  };
  cta?: { origem: string; total: number }[];
  funil?: {
    modalAberto: number;
    stepCompleto: Record<string, number>;
    leadEnviado: number;
    leadErro: number;
    abandonadoPorStep: Record<string, number>;
  };
  replaysUrl?: string;
}

const CTA_LABELS: Record<string, string> = {
  hero: "Hero (CTA laranja)",
  header: "Topo (header)",
  mobile_menu: "Menu mobile",
  location: "Seção Localização",
  amenities: "Seção Amenidades",
};

const POLL_MS = 30_000;

function formatDuration(seg: number): string {
  if (!seg || seg <= 0) return "—";
  const m = Math.floor(seg / 60);
  const s = Math.round(seg % 60);
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

function pct(parte: number, todo: number): string {
  if (!todo) return "—";
  return `${Math.round((parte / todo) * 100)}%`;
}

/* ─── Blocos de UI ─── */

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="text-caption text-white/25 mb-6">{children}</p>;
}

function Bar({ value, max }: { value: number; max: number }) {
  const width = max > 0 ? Math.max((value / max) * 100, value > 0 ? 2 : 0) : 0;
  return (
    <div className="h-2 w-full bg-white/8 overflow-hidden">
      <div
        className="h-full bg-white/80 transition-all duration-700"
        style={{ width: `${width}%` }}
      />
    </div>
  );
}

export function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/stats");
      if (res.status === 401) {
        router.refresh(); // cookie expirou → volta ao login
        return;
      }
      const data: Stats = await res.json();
      if (data.error && !data.kpis) {
        setFetchError(data.error);
        setStats((prev) => prev ?? data);
      } else {
        setFetchError(data.error ?? null);
        setStats(data);
      }
    } catch {
      setFetchError("Erro de conexão ao atualizar.");
    }
  }, [router]);

  // Polling 30s, pausado com a aba oculta
  useEffect(() => {
    load();
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, POLL_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") load();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [load]);

  const logout = async () => {
    await fetch("/api/admin/login", { method: "DELETE" });
    router.refresh();
  };

  const funil = stats?.funil;
  const estagios = funil
    ? [
        { label: "Abriu o formulário", valor: funil.modalAberto },
        { label: "Preencheu os dados (passo 1)", valor: funil.stepCompleto["1"] ?? 0 },
        { label: "Escolheu a intenção (passo 2)", valor: funil.stepCompleto["2"] ?? 0 },
        { label: "Enviou (lead)", valor: funil.leadEnviado },
      ]
    : [];
  const maxCta = Math.max(1, ...(stats?.cta ?? []).map((c) => c.total));

  return (
    <main className="noise-strong min-h-screen bg-black text-white">
      <div className="mx-auto max-w-[1400px] px-6 py-10 md:px-12">
        {/* Header do painel */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-5">
            <Image
              src="/logos/use-moema-branco.svg"
              alt="use.moema"
              width={120}
              height={28}
              priority
            />
            <span className="text-caption text-white/25 hidden md:block">
              Painel da Landing Page
            </span>
          </div>
          <button
            onClick={logout}
            className="text-xs font-medium tracking-[0.08em] uppercase text-white/40 hover:text-white transition-colors cursor-pointer"
          >
            Sair
          </button>
        </div>

        <div className="rule-dark mt-8 mb-12" />

        {/* Estado: PostHog não configurado */}
        {stats && !stats.configured && (
          <div className="border border-white/10 p-10 max-w-2xl">
            <h2 className="text-h3 mb-4">Falta configurar o PostHog</h2>
            <p className="text-body text-white/50">{stats.error}</p>
          </div>
        )}

        {/* Carregando */}
        {!stats && (
          <p className="text-body text-white/40">Carregando dados…</p>
        )}

        {stats?.configured && stats.kpis && (
          <>
            {/* Ao vivo + KPIs */}
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-4 border border-white/8 p-8 md:p-10">
                <SectionLabel>Ao vivo agora</SectionLabel>
                <div className="flex items-baseline gap-4">
                  <span className="text-mega leading-none tabular-nums">
                    {stats.aoVivo ?? 0}
                  </span>
                  <span className="relative flex h-3 w-3">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-60 animate-ping" />
                    <span className="relative inline-flex h-3 w-3 rounded-full bg-green-400" />
                  </span>
                </div>
                <p className="text-sm text-white/30 mt-4">
                  pessoas no site — últimos 5 min
                </p>
              </div>

              <div className="lg:col-span-8 border border-white/8 p-8 md:p-10">
                <SectionLabel>Visitantes e tempo no site</SectionLabel>
                <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
                  <div>
                    <p className="text-h1 leading-none tabular-nums">
                      {stats.kpis.visitantes.hoje}
                    </p>
                    <p className="text-sm text-white/30 mt-2">visitantes hoje</p>
                  </div>
                  <div>
                    <p className="text-h1 leading-none tabular-nums">
                      {stats.kpis.visitantes.d7}
                    </p>
                    <p className="text-sm text-white/30 mt-2">últimos 7 dias</p>
                  </div>
                  <div>
                    <p className="text-h1 leading-none tabular-nums">
                      {stats.kpis.visitantes.d30}
                    </p>
                    <p className="text-sm text-white/30 mt-2">últimos 30 dias</p>
                  </div>
                  <div>
                    <p className="text-h1 leading-none tabular-nums">
                      {formatDuration(stats.kpis.duracaoMediaSeg)}
                    </p>
                    <p className="text-sm text-white/30 mt-2">
                      tempo médio no site (7d)
                    </p>
                  </div>
                </div>
                <p className="text-xs text-white/20 mt-8">
                  Pageviews: {stats.kpis.pageviews.hoje} hoje ·{" "}
                  {stats.kpis.pageviews.d7} em 7d · {stats.kpis.pageviews.d30}{" "}
                  em 30d
                </p>
              </div>
            </div>

            {/* Cliques por CTA + Funil */}
            <div className="grid gap-10 lg:grid-cols-12 mt-10">
              <div className="lg:col-span-5 border border-white/8 p-8 md:p-10">
                <SectionLabel>
                  Cliques em &ldquo;Tenho interesse&rdquo; — por botão (30d)
                </SectionLabel>
                {(stats.cta?.length ?? 0) === 0 && (
                  <p className="text-body text-white/30">
                    Nenhum clique registrado ainda.
                  </p>
                )}
                <div className="space-y-6">
                  {stats.cta?.map((c) => (
                    <div key={c.origem}>
                      <div className="flex items-baseline justify-between mb-2">
                        <span className="text-sm text-white/60">
                          {CTA_LABELS[c.origem] ?? c.origem}
                        </span>
                        <span className="text-h3 tabular-nums">{c.total}</span>
                      </div>
                      <Bar value={c.total} max={maxCta} />
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-7 border border-white/8 p-8 md:p-10">
                <SectionLabel>
                  Funil do formulário — onde as pessoas param (30d)
                </SectionLabel>
                {funil && funil.modalAberto === 0 ? (
                  <p className="text-body text-white/30">
                    Ninguém abriu o formulário ainda.
                  </p>
                ) : (
                  <div className="space-y-6">
                    {estagios.map((e, i) => {
                      const anterior = i > 0 ? estagios[i - 1].valor : e.valor;
                      const queda = i > 0 ? anterior - e.valor : 0;
                      return (
                        <div key={e.label}>
                          <div className="flex items-baseline justify-between mb-2">
                            <span className="text-sm text-white/60">
                              {e.label}
                            </span>
                            <span className="text-sm text-white/30">
                              {i > 0 && queda > 0 && (
                                <span className="text-red-400/70 mr-3">
                                  −{queda} desistiu
                                </span>
                              )}
                              <span className="text-h3 text-white tabular-nums">
                                {e.valor}
                              </span>
                              <span className="ml-2 tabular-nums">
                                {pct(e.valor, estagios[0].valor)}
                              </span>
                            </span>
                          </div>
                          <Bar value={e.valor} max={estagios[0].valor} />
                        </div>
                      );
                    })}

                    {funil && (
                      <p className="text-xs text-white/20 pt-2">
                        Fechou o formulário no meio: passo 1 —{" "}
                        {funil.abandonadoPorStep["1"] ?? 0} · passo 2 —{" "}
                        {funil.abandonadoPorStep["2"] ?? 0} · passo 3 —{" "}
                        {funil.abandonadoPorStep["3"] ?? 0}
                        {funil.leadErro > 0 &&
                          ` · erros de envio: ${funil.leadErro}`}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Heatmap */}
            <div className="border border-white/8 p-8 md:p-10 mt-10">
              <SectionLabel>
                Mapa de calor — onde as pessoas clicam
              </SectionLabel>
              <HeatmapViewer />
            </div>

            {/* Replays */}
            {stats.replaysUrl && (
              <div className="border border-white/8 p-8 md:p-10 mt-10 flex items-center justify-between flex-wrap gap-4">
                <div>
                  <p className="text-h3">Gravações de sessão</p>
                  <p className="text-sm text-white/30 mt-1">
                    Assista o vídeo de visitantes reais navegando no site.
                  </p>
                </div>
                <a
                  href={stats.replaysUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border border-white/30 px-8 py-3.5 text-xs font-medium tracking-[0.08em] uppercase text-white hover:bg-white hover:text-black transition-all duration-300"
                >
                  Abrir no PostHog →
                </a>
              </div>
            )}
          </>
        )}

        {/* Rodapé */}
        <div className="mt-12 flex items-center justify-between text-xs text-white/20">
          <span>
            {fetchError
              ? `⚠ ${fetchError}`
              : stats?.atualizadoEm
                ? `Atualizado às ${new Date(stats.atualizadoEm).toLocaleTimeString("pt-BR")} · atualiza a cada 30s`
                : ""}
          </span>
          <span>use.moema — painel interno</span>
        </div>
      </div>
    </main>
  );
}
