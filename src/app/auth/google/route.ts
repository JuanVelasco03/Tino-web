import { NextResponse, type NextRequest } from "next/server";
import { completarConGoogle } from "@/services/autenticacion";

/**
 * Regreso del acceso con Google: Supabase redirige aquí con `code` (PKCE) o,
 * si el usuario canceló o Google falló, con `error`. El perfil lo crea el
 * trigger de `auth.users` en la base, igual que con correo.
 */
export async function GET(request: NextRequest) {
  const codigo = request.nextUrl.searchParams.get("code");
  const conSesion = codigo ? await completarConGoogle(codigo) : false;
  return NextResponse.redirect(new URL(conSesion ? "/" : "/login?error=google", request.url));
}
