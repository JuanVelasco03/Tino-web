/**
 * Destinos al revelar cifras (SPEC 14): a dónde volver tras la contraseña o
 * tras Google. Solo las cuatro pantallas con cifras ocultas; cualquier otra
 * cosa (otra ruta, otro sitio, `//otro.sitio`) vuelve a `/cuentas`. Así
 * `destino` no sirve de redirección abierta.
 */

export const RUTAS_PRIVADAS = ["/cuentas", "/inversiones", "/resumen", "/metas"] as const;

export type RutaPrivada = (typeof RUTAS_PRIVADAS)[number];

export const DESTINO_POR_DEFECTO: RutaPrivada = "/cuentas";

/** Parámetros del panel de revelar: no viajan al destino. */
const PARAMETROS_PANEL = ["revelar", "error"];

const BASE = "http://tino.invalid";

function esRutaPrivada(ruta: string): ruta is RutaPrivada {
  return (RUTAS_PRIVADAS as readonly string[]).includes(ruta);
}

/**
 * Ruta relativa segura: una de las cuatro, con su consulta (`?inversion=…`)
 * sin los parámetros del panel. Lo demás → `/cuentas`.
 */
export function destinoPermitido(valor: string | null | undefined): string {
  if (typeof valor !== "string" || !valor.startsWith("/") || valor.startsWith("//") || valor.includes("\\")) {
    return DESTINO_POR_DEFECTO;
  }
  let url: URL;
  try {
    url = new URL(valor, BASE);
  } catch {
    return DESTINO_POR_DEFECTO;
  }
  if (url.origin !== BASE || !esRutaPrivada(url.pathname)) return DESTINO_POR_DEFECTO;
  for (const parametro of PARAMETROS_PANEL) url.searchParams.delete(parametro);
  const consulta = url.searchParams.toString();
  return consulta ? `${url.pathname}?${consulta}` : url.pathname;
}

type Parametros = Record<string, string | string[] | undefined>;

/** Ruta actual de una página (sus `searchParams`), sin los parámetros del panel: el destino del revelado. */
export function rutaActual(ruta: RutaPrivada, parametros: Parametros): string {
  const consulta = new URLSearchParams();
  for (const [clave, valor] of Object.entries(parametros)) {
    if (typeof valor === "string") consulta.append(clave, valor);
  }
  return destinoPermitido(consulta.size > 0 ? `${ruta}?${consulta.toString()}` : ruta);
}

/** La misma ruta con el panel de revelar abierto (`revelar=1`, y `error=google` si volvió con error). */
export function rutaRevelar(ruta: string, error?: "google"): string {
  const url = new URL(destinoPermitido(ruta), BASE);
  url.searchParams.set("revelar", "1");
  if (error) url.searchParams.set("error", error);
  return `${url.pathname}?${url.searchParams.toString()}`;
}
