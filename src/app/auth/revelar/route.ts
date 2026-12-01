import { NextResponse, type NextRequest } from "next/server";
import { destinoPermitido, rutaRevelar } from "@/domain/privacidad/destino";
import { completarRevelarConGoogle } from "@/services/privacidad";

/**
 * Regreso de Google al revelar cifras (SPEC 14): canjea el `code`, escribe el
 * permiso de 10 minutos y vuelve a la pantalla. `destino` solo puede ser una
 * de las cuatro pantallas con cifras ocultas; cualquier otro, `/cuentas`. Si
 * falla, la misma pantalla con el panel abierto y `error=google`.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const destino = destinoPermitido(searchParams.get("destino"));
  const codigo = searchParams.get("code");
  const revelado = codigo ? await completarRevelarConGoogle(codigo) : false;
  return NextResponse.redirect(new URL(revelado ? destino : rutaRevelar(destino, "google"), request.url));
}
