import { NextResponse, type NextRequest } from "next/server";
import { urlRegreso } from "@/domain/autenticacion/ventana";
import { destinoPermitido, rutaRevelar } from "@/domain/privacidad/destino";
import { completarRevelarConGoogle } from "@/services/privacidad";

/**
 * Regreso de Google al revelar cifras (SPEC 14): canjea el `code`, escribe el
 * permiso de 10 minutos y vuelve a la pantalla. `destino` solo puede ser una
 * de las cuatro pantallas con cifras ocultas; cualquier otro, `/cuentas`. Si
 * falla, la misma pantalla con el panel abierto y `error=google`. Con
 * `ventana=1` (ventana emergente, SPEC 15) termina en `/auth/listo`, y la
 * pestaña de Tino vuelve a pedir el destino.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const destino = destinoPermitido(searchParams.get("destino"));
  const codigo = searchParams.get("code");
  const revelado = codigo ? await completarRevelarConGoogle(codigo) : false;
  if (searchParams.get("ventana") === "1") {
    return NextResponse.redirect(urlRegreso(request.url, "revelar", revelado ? "ok" : "error"));
  }
  return NextResponse.redirect(new URL(revelado ? destino : rutaRevelar(destino, "google"), request.url));
}
