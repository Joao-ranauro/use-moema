"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

export function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        // O server component reavalia o cookie e troca para o dashboard
        router.refresh();
      } else {
        setError(data.error ?? "Erro ao entrar. Tente novamente.");
        setLoading(false);
      }
    } catch {
      setError("Erro de conexão. Tente novamente.");
      setLoading(false);
    }
  };

  return (
    <main className="noise-strong relative flex min-h-screen items-center justify-center bg-black px-6">
      <form onSubmit={onSubmit} className="w-full max-w-sm">
        <Image
          src="/logos/use-moema-branco.svg"
          alt="use.moema"
          width={140}
          height={32}
          className="mb-10"
          priority
        />
        <p className="text-caption text-white/25 mb-8">
          Painel da Landing Page — acesso restrito
        </p>

        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Senha"
          autoFocus
          className="w-full bg-transparent border-b border-white/10 py-3.5 text-sm text-white placeholder:text-white/25 focus:border-white focus:outline-none transition-colors duration-500"
        />

        {error && (
          <p className="text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded px-4 py-3 mt-5">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={!password || loading}
          className={`mt-8 w-full border px-8 py-3.5 text-xs font-medium tracking-[0.08em] uppercase transition-all duration-300 cursor-pointer ${
            password && !loading
              ? "border-white/30 text-white hover:bg-white hover:text-black"
              : "border-white/10 text-white/20 cursor-not-allowed"
          }`}
        >
          {loading ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </main>
  );
}
