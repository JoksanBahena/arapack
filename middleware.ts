import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "arapack_session";

/** Lee la fecha de expiración del JWT (sin verificar la firma: eso lo hace el backend). */
function isExpired(token: string): boolean {
  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
    );
    return typeof payload.exp !== "number" || payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

/**
 * Redirige según haya o no sesión. Es solo navegación: la seguridad real la
 * aplica el backend, que valida el token en cada petición.
 */
export function middleware(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const loggedIn = !!token && !isExpired(token);
  const { pathname, search } = request.nextUrl;

  if (pathname.startsWith("/dashboard") && !loggedIn) {
    const url = new URL("/", request.url);
    url.searchParams.set("callbackUrl", pathname + search);
    const response = NextResponse.redirect(url);
    if (token) response.cookies.delete(SESSION_COOKIE);
    return response;
  }
  // El backend rechazó el token aunque no haya vencido (usuario desactivado, clave
  // rotada…): se borra la cookie y se muestra el login, sin volver a /dashboard.
  if (pathname === "/" && request.nextUrl.searchParams.has("expired")) {
    const response = NextResponse.next();
    if (token) response.cookies.delete(SESSION_COOKIE);
    return response;
  }
  if (pathname === "/" && loggedIn) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/dashboard/:path*"],
};
