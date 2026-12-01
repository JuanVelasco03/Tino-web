/**
 * Google en ventana emergente (SPEC 15): la pestaña de Tino abre Google en
 * una ventana aparte y espera un aviso por el canal `tino-auth`. El aviso
 * solo dice «terminó, bien o mal»: nunca lleva tokens ni rutas. La sesión y
 * el permiso de revelado ya quedaron en las cookies del mismo origen.
 */
import { destinoPermitido } from "@/domain/privacidad/destino";

/** `BroadcastChannel` del aviso; también la clave efímera del respaldo por `localStorage`. */
export const CANAL_AUTH = "tino-auth";

/** Nombre de la ventana: abrirla otra vez reutiliza la misma. */
export const NOMBRE_VENTANA = "tino-google";

export const OPCIONES_VENTANA = "popup,width=500,height=640";

export type ModoVentana = "entrar" | "revelar";
export type ResultadoVentana = "ok" | "error";

export type AvisoAuth = { modo: ModoVentana; resultado: ResultadoVentana };

const MODOS: readonly string[] = ["entrar", "revelar"] satisfies ModoVentana[];
const RESULTADOS: readonly string[] = ["ok", "error"] satisfies ResultadoVentana[];

/** `modo` de una consulta, o `null` si no es uno de los dos. */
export function modoVentana(valor: string | null | undefined): ModoVentana | null {
  return typeof valor === "string" && MODOS.includes(valor) ? (valor as ModoVentana) : null;
}

/**
 * `true` solo para `{ modo, resultado }` con valores conocidos y ninguna otra
 * clave. Cualquier otra forma se descarta.
 */
export function esAvisoAuth(valor: unknown): valor is AvisoAuth {
  if (typeof valor !== "object" || valor === null || Array.isArray(valor)) return false;
  if (Object.getPrototypeOf(valor) !== Object.prototype) return false;
  const claves = Object.keys(valor);
  if (claves.length !== 2 || !claves.includes("modo") || !claves.includes("resultado")) return false;
  const { modo, resultado } = valor as Record<string, unknown>;
  return typeof modo === "string" && MODOS.includes(modo) && typeof resultado === "string" && RESULTADOS.includes(resultado);
}

/** Aviso de la consulta de `/auth/listo` (`modo`, `resultado`), o `null` si no es válido. */
export function avisoDeConsulta(modo: unknown, resultado: unknown): AvisoAuth | null {
  const aviso = { modo, resultado };
  return esAvisoAuth(aviso) ? aviso : null;
}

/**
 * Ruta que abre la ventana: `/auth/google/iniciar?modo=…`. Al revelar lleva
 * `destino`, validado con `destinoPermitido` (lo no permitido → `/cuentas`).
 */
export function urlInicio(modo: ModoVentana, destino?: string): string {
  const consulta = new URLSearchParams({ modo });
  if (modo === "revelar") consulta.set("destino", destinoPermitido(destino));
  return `/auth/google/iniciar?${consulta.toString()}`;
}

/** URL absoluta de `/auth/listo` sobre `base` (el origen o la URL de la petición). */
export function urlRegreso(base: string | URL, modo: ModoVentana, resultado: ResultadoVentana): URL {
  const url = new URL("/auth/listo", base);
  url.searchParams.set("modo", modo);
  url.searchParams.set("resultado", resultado);
  return url;
}
