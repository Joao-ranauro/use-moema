import type { Metadata } from "next";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, isValidAdminToken } from "@/lib/admin-auth";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const metadata: Metadata = {
  title: "Painel da Landing Page",
  robots: { index: false, follow: false },
};

// Decisão login × dashboard é por cookie — nunca cachear o HTML
export const dynamic = "force-dynamic";

export default async function AdminLpPage() {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  const authed = await isValidAdminToken(token);
  return authed ? <AdminDashboard /> : <AdminLogin />;
}
