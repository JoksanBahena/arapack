import "server-only";

import { cookies } from "next/headers";

/**
 * Sesión del usuario.
 *
 * El token que emite el backend se guarda en una cookie httpOnly: el JavaScript
 * del navegador no puede leerla, así que un XSS no puede robar el token. Solo el
 * servidor de Next.js la usa para llamar a la API.
 */
export const SESSION_COOKIE = "arapack_session";

export type SessionUser = {
  id: string;
  username: string;
  full_name: string;
  role: "admin" | "planner" | "viewer";
};

export async function getToken(): Promise<string | undefined> {
  return (await cookies()).get(SESSION_COOKIE)?.value;
}

export async function setSession(token: string, expiresIn: number) {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: expiresIn,
  });
}

export async function clearSession() {
  (await cookies()).delete(SESSION_COOKIE);
}
