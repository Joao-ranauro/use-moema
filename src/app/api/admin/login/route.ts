import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  adminToken,
  tokenForPassword,
} from "@/lib/admin-auth";

/* ─── Simple in-memory rate limiter (10 req/min per IP) ─── */
const rateMap = new Map<string, number[]>();
const RATE_LIMIT = 10;
const RATE_WINDOW = 60_000; // 1 min

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateMap.get(ip) ?? []).filter(
    (t) => now - t < RATE_WINDOW
  );

  if (timestamps.length >= RATE_LIMIT) {
    rateMap.set(ip, timestamps);
    return true;
  }

  timestamps.push(now);
  rateMap.set(ip, timestamps);
  return false;
}

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { success: false, error: "Muitas tentativas. Aguarde um momento." },
      { status: 429 }
    );
  }

  const expected = await adminToken();
  if (!expected) {
    return NextResponse.json(
      {
        success: false,
        error: "Painel não configurado: defina ADMIN_LP_PASSWORD.",
      },
      { status: 503 }
    );
  }

  let body: { password?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Payload inválido." },
      { status: 400 }
    );
  }

  const password = typeof body.password === "string" ? body.password : "";
  const received = await tokenForPassword(password);

  // Comparação em tempo constante (ambos são hex sha256 de 64 chars)
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ received.charCodeAt(i);
  }

  if (diff !== 0) {
    return NextResponse.json(
      { success: false, error: "Senha incorreta." },
      { status: 401 }
    );
  }

  const res = NextResponse.json({ success: true });
  res.cookies.set(ADMIN_COOKIE, expected, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 dias
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ success: true });
  res.cookies.set(ADMIN_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
