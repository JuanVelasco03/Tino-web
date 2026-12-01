/**
 * Permiso de revelado de cifras (SPEC 14): valor firmado de la cookie
 * `tino_revelado`. SOLO SERVIDOR: usa `node:crypto` y `CLAVE_REVELADO`.
 *
 * Valor: `${usuarioId}.${venceMs}.${firma}`, con
 * `firma = base64url(HMAC-SHA256(CLAVE_REVELADO, `${usuarioId}.${venceMs}`))`.
 * Cualquier valor que no verifique cuenta como oculto: nunca es un error.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { claveRevelado } from "./env-servidor";

export const COOKIE_REVELADO = "tino_revelado";

/** Diez minutos: lo que dura un revelado. */
export const DURACION_REVELADO_MS = 10 * 60 * 1000;

export type PermisoRevelado = { usuarioId: string; vence: Date };

function firma(contenido: string): string {
  return createHmac("sha256", claveRevelado()).update(contenido).digest("base64url");
}

/** Valor de la cookie para `usuarioId` hasta `vence`. */
export function firmar(usuarioId: string, vence: Date): string {
  const contenido = `${usuarioId}.${vence.getTime()}`;
  return `${contenido}.${firma(contenido)}`;
}

/**
 * El permiso si `valor` es válido para `usuarioId` en `ahora`: firma correcta
 * (comparada en tiempo constante), del mismo usuario y con
 * `ahora < vence ≤ ahora + 10 min`. Si no, `null`.
 */
export function verificar(valor: string | undefined, usuarioId: string, ahora: Date): PermisoRevelado | null {
  if (!valor) return null;
  const partes = valor.split(".");
  if (partes.length !== 3) return null;
  const [id, venceTexto, firmaRecibida] = partes;
  if (id === "" || id !== usuarioId || !/^\d{1,16}$/.test(venceTexto)) return null;

  const esperada = Buffer.from(firma(`${id}.${venceTexto}`));
  const recibida = Buffer.from(firmaRecibida);
  if (recibida.length !== esperada.length || !timingSafeEqual(recibida, esperada)) return null;

  const vence = Number(venceTexto);
  const ahoraMs = ahora.getTime();
  if (!(ahoraMs < vence && vence <= ahoraMs + DURACION_REVELADO_MS)) return null;
  return { usuarioId: id, vence: new Date(vence) };
}
