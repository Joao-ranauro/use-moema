export const ADMIN_COOKIE = "admin_lp_auth";
const SALT = "use-moema-admin-lp-v1";

/**
 * Deriva o token do cookie a partir de uma senha: sha256(salt::senha) em hex.
 * O cookie nunca contém a senha em claro. Web Crypto — funciona em Edge e Node.
 */
export async function tokenForPassword(password: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`${SALT}::${password}`)
  );
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Token esperado, derivado de ADMIN_LP_PASSWORD. Null se a env não existe. */
export async function adminToken(): Promise<string | null> {
  const pwd = process.env.ADMIN_LP_PASSWORD;
  if (!pwd) return null;
  return tokenForPassword(pwd);
}

/** Compara o valor do cookie com o token esperado em tempo constante. */
export async function isValidAdminToken(
  value?: string | null
): Promise<boolean> {
  const expected = await adminToken();
  if (!expected || !value || value.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ value.charCodeAt(i);
  }
  return diff === 0;
}
