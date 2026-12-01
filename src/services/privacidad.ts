/**
 * Cifras ocultas de inversiones y patrimonio (SPEC 14). Solo servidor.
 *
 * Las cifras llegan ocultas salvo con un permiso de revelado vigente: la
 * cookie `tino_revelado`, firmada, ligada al usuario y de 10 minutos. Revelar
 * es volver a identificarse con el proveedor (RN-20): la contraseña de
 * Supabase o Google. Tino no guarda PIN ni contraseña.
 */
import { cookies } from "next/headers";
import { destinoPermitido } from "@/domain/privacidad/destino";
import { MENSAJE_SIN_API } from "@/lib/sin-conexion";
import { COOKIE_REVELADO, DURACION_REVELADO_MS, firmar, verificar } from "@/lib/permiso-revelado";
import * as repositorio from "@/repositories/supabase/autenticacion";

/** `hasta`: ISO 8601 UTC. */
export type EstadoCifras = { revelado: false } | { revelado: true; hasta: string };

/** Cómo puede revelar el usuario: según las identidades de su sesión. */
export type MetodosRevelar = { contrasena: boolean; google: boolean };

export type ResultadoRevelar = { ok: true } | { ok: false; mensaje: string };

export const MENSAJES_PRIVACIDAD = {
  contrasenaIncorrecta: "Contraseña incorrecta.",
  contrasenaVacia: "Escribe tu contraseña.",
  sinContrasena: "Tu cuenta no entra con contraseña.",
  generico: MENSAJE_SIN_API,
} as const;

/** Tope de la contraseña recibida: nada razonable la supera y evita cuerpos enormes hacia Supabase. */
const MAX_CONTRASENA = 256;

const OCULTO: EstadoCifras = { revelado: false };

/**
 * Estado de las cifras de esta petición: revelado solo con un permiso válido
 * para el usuario de la sesión. Cualquier otro caso, oculto; nunca lanza por
 * la cookie (sin `CLAVE_REVELADO` tampoco: queda oculto).
 */
export async function estadoCifras(): Promise<EstadoCifras> {
  const valor = (await cookies()).get(COOKIE_REVELADO)?.value;
  if (!valor) return OCULTO;
  const sesion = await repositorio.sesionActual();
  if (!sesion) return OCULTO;
  try {
    const permiso = verificar(valor, sesion.usuarioId, new Date());
    return permiso ? { revelado: true, hasta: permiso.vence.toISOString() } : OCULTO;
  } catch {
    return OCULTO;
  }
}

/** `true` si las cifras van ocultas en esta petición. */
export async function cifrasOcultas(): Promise<boolean> {
  return !(await estadoCifras()).revelado;
}

/** Métodos para revelar: contraseña con identidad `email`, Google con `google`. */
export async function metodosRevelar(): Promise<MetodosRevelar> {
  const sesion = await repositorio.sesionActual();
  const proveedores = sesion?.proveedores ?? [];
  return { contrasena: proveedores.includes("email") && sesion?.correo != null, google: proveedores.includes("google") };
}

/** Escribe el permiso de 10 minutos. Solo en una server action o un route handler. */
async function escribirPermiso(usuarioId: string): Promise<void> {
  const valor = firmar(usuarioId, new Date(Date.now() + DURACION_REVELADO_MS));
  (await cookies()).set(COOKIE_REVELADO, valor, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DURACION_REVELADO_MS / 1000,
  });
}

/** Borra el permiso: ocultar antes de tiempo, entrar y cerrar sesión. Solo en una server action o un route handler. */
export async function ocultar(): Promise<void> {
  (await cookies()).delete(COOKIE_REVELADO);
}

/**
 * Revela con la contraseña de la sesión (`signInWithPassword` con su correo).
 * Si es otro usuario (imposible con el correo de la sesión), no escribe el
 * permiso. La contraseña no se guarda ni se registra.
 */
export async function revelarConContrasena(contrasena: string): Promise<ResultadoRevelar> {
  if (contrasena === "") return { ok: false, mensaje: MENSAJES_PRIVACIDAD.contrasenaVacia };
  if (contrasena.length > MAX_CONTRASENA) return { ok: false, mensaje: MENSAJES_PRIVACIDAD.contrasenaIncorrecta };

  const sesion = await repositorio.sesionActual();
  if (!sesion) return { ok: false, mensaje: MENSAJES_PRIVACIDAD.generico };
  if (!sesion.proveedores.includes("email") || sesion.correo === null) {
    return { ok: false, mensaje: MENSAJES_PRIVACIDAD.sinContrasena };
  }

  const resultado = await repositorio.verificarContrasena(sesion.correo, contrasena);
  if (resultado.error) {
    const incorrecta = resultado.error.codigo === "invalid_credentials";
    return { ok: false, mensaje: incorrecta ? MENSAJES_PRIVACIDAD.contrasenaIncorrecta : MENSAJES_PRIVACIDAD.generico };
  }
  if (resultado.usuarioId !== sesion.usuarioId) return { ok: false, mensaje: MENSAJES_PRIVACIDAD.generico };

  await escribirPermiso(sesion.usuarioId);
  return { ok: true };
}

/**
 * URL de Google para revelar, con `prompt: "select_account"`. Regresa a
 * `/auth/revelar?destino=<ruta>` (con `&ventana=1` en una ventana emergente,
 * SPEC 15); `null` si Supabase no la dio.
 */
export async function urlRevelarConGoogle(
  origen: string,
  destino: string,
  opciones: { ventana?: boolean } = {},
): Promise<string | null> {
  const consulta = new URLSearchParams({ destino: destinoPermitido(destino) });
  if (opciones.ventana) consulta.set("ventana", "1");
  const retorno = `${origen}/auth/revelar?${consulta.toString()}`;
  const { url } = await repositorio.urlAccesoGoogle(retorno, { elegirCuenta: true });
  return url;
}

/**
 * Regreso de Google: canjea el código y escribe el permiso para el usuario
 * de la sesión nueva (si eligió otra cuenta, es ese otro usuario con sus
 * propios datos, RN-12). `false` si el canje falló.
 */
export async function completarRevelarConGoogle(codigo: string): Promise<boolean> {
  const usuarioId = await repositorio.canjearCodigoConUsuario(codigo);
  if (!usuarioId) return false;
  await escribirPermiso(usuarioId);
  return true;
}
