import { NextResponse, type NextRequest } from "next/server";
import { urlRegreso } from "@/domain/autenticacion/ventana";
import { completarConGoogle } from "@/services/autenticacion";

/**
 * Regreso del acceso con Google: Supabase redirige aquí con `code` (PKCE) o,
 * si el usuario canceló o Google falló, con `error`. El perfil lo crea el
 * trigger de `auth.users` en la base, igual que con correo. Con `ventana=1`
 * (ventana emergente, SPEC 15) termina en `/auth/listo`, que avisa a la
 * pestaña de Tino y se cierra.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const codigo = searchParams.get("code");
  const conSesion = codigo ? await completarConGoogle(codigo) : false;
  if (searchParams.get("ventana") === "1") {
    return NextResponse.redirect(urlRegreso(request.url, "entrar", conSesion ? "ok" : "error"));
  }
  return NextResponse.redirect(new URL(conSesion ? "/" : "/login?error=google", request.url));
}
