import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, isValidAdminToken } from "@/lib/admin-auth";

export const config = {
  matcher: ["/api/admin/:path*"],
};

// Protege todos os dados do painel /admin-lp — a página em si decide
// login × dashboard pelo cookie no server component (sem loop de redirect).
export default async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/api/admin/login") return NextResponse.next();

  const ok = await isValidAdminToken(req.cookies.get(ADMIN_COOKIE)?.value);
  if (ok) return NextResponse.next();

  return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
}
