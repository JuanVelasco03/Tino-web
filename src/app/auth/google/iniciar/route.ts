import { NextResponse, type NextRequest } from "next/server";
import { modoVentana, urlRegreso } from "@/domain/autenticacion/ventana";
import { destinoPermitido } from "@/domain/privacidad/destino";
import { iniciarConGoogle } from "@/services/autenticacion";
import { urlRevelarConGoogle } from "@/services/privacidad";

/**
 * Inicio del acceso con Google dentro de la ventana emergente (SPEC 15):
 * `?modo=entrar|revelar[&destino=<ruta>]`. Pide a Supabase la URL de Google
 * (el verificador PKCE queda en las cookies del origen) y redirige a ella.
 * El regreso lleva `ventana=1`, que termina en `/auth/listo`. Al revelar,
 * `destino` pasa por `destinoPermitido` (SPEC 14). Sin `modo` válido o sin
 * URL de Supabase, `/auth/listo` con error.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const modo = modoVentana(searchParams.get("modo"));
  if (!modo) return NextResponse.redirect(new URL("/auth/listo", request.url));

  const url =
    modo === "entrar"
      ? await iniciarConGoogle(origin, { ventana: true })
      : await urlRevelarConGoogle(origin, destinoPermitido(searchParams.get("destino")), { ventana: true });

  return NextResponse.redirect(url ?? urlRegreso(request.url, modo, "error"));
}
