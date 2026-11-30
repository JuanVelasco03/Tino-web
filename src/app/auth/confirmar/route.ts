import { NextResponse, type NextRequest } from "next/server";
import { confirmarConCodigo, confirmarEnlace } from "@/services/autenticacion";

const TIPOS_ACEPTADOS = ["email", "signup"] as const;

/**
 * Destino del enlace del correo de confirmación: verifica e inicia sesión.
 *
 * Acepta dos formas:
 * - `token_hash` + `type`: plantilla de correo propia que apunta aquí.
 * - `code`: plantilla por defecto de Supabase, que confirma en su `/verify` y
 *   redirige con un código PKCE. El correo ya quedó confirmado; si el canje
 *   falla (otro navegador), se manda a entrar sin mostrar un error falso.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  const codigo = searchParams.get("code");
  if (codigo) {
    const conSesion = await confirmarConCodigo(codigo);
    return NextResponse.redirect(new URL(conSesion ? "/" : "/login", request.url));
  }

  const tokenHash = searchParams.get("token_hash");
  const tipo = TIPOS_ACEPTADOS.find((t) => t === searchParams.get("type"));

  const verificado = tokenHash && tipo ? await confirmarEnlace(tokenHash, tipo) : false;

  const destino = verificado ? "/" : "/login?error=confirmacion";
  return NextResponse.redirect(new URL(destino, request.url));
}
