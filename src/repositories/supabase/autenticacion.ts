/**
 * Acceso a Supabase Auth. Solo obtiene el cliente con `crearClienteServidor()`
 * y devuelve el código de error de Supabase sin traducir: traducir es del servicio.
 */
import { crearClienteServidor } from "./servidor";

/** `codigo` es el `error.code` de Supabase; `"desconocido"` si no trae uno (p. ej. fallo de red). */
export type ResultadoAuth = { error: null } | { error: { codigo: string } };

/** Tipos de enlace de correo que Tino acepta confirmar. */
export type TipoEnlace = "email" | "signup";

function aResultado(error: { code?: string } | null): ResultadoAuth {
  return error === null ? { error: null } : { error: { codigo: error.code ?? "desconocido" } };
}

export async function iniciarSesion(correo: string, contrasena: string): Promise<ResultadoAuth> {
  const supabase = await crearClienteServidor();
  const { error } = await supabase.auth.signInWithPassword({ email: correo, password: contrasena });
  return aResultado(error);
}

export async function registrar(
  correo: string,
  contrasena: string,
  urlConfirmacion: string,
): Promise<ResultadoAuth> {
  const supabase = await crearClienteServidor();
  const { error } = await supabase.auth.signUp({
    email: correo,
    password: contrasena,
    options: { emailRedirectTo: urlConfirmacion },
  });
  return aResultado(error);
}

export async function verificarEnlace(
  tokenHash: string,
  tipo: TipoEnlace,
): Promise<ResultadoAuth> {
  const supabase = await crearClienteServidor();
  const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: tipo });
  return aResultado(error);
}

/**
 * Canjea el `code` (flujo PKCE) con el que Supabase redirige tras verificar el
 * enlace en su propio `/verify`. Necesita el verificador que `signUp` dejó en
 * las cookies de este navegador.
 */
export async function canjearCodigo(codigo: string): Promise<ResultadoAuth> {
  const supabase = await crearClienteServidor();
  const { error } = await supabase.auth.exchangeCodeForSession(codigo);
  return aResultado(error);
}

/**
 * Pide a Supabase la URL de consentimiento de Google (flujo PKCE). El
 * verificador queda en las cookies de este navegador vía `crearClienteServidor`;
 * `urlRetorno` lo canjea con `canjearCodigo`.
 */
export async function urlAccesoGoogle(
  urlRetorno: string,
  opciones: { elegirCuenta?: boolean } = {},
): Promise<{ url: string; error: null } | { url: null; error: { codigo: string } }> {
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: urlRetorno,
      // Al revelar cifras (SPEC 14), Google pide al menos elegir la cuenta.
      ...(opciones.elegirCuenta ? { queryParams: { prompt: "select_account" } } : {}),
    },
  });
  if (error || !data.url) return { url: null, error: { codigo: error?.code ?? "desconocido" } };
  return { url: data.url, error: null };
}

/** Sesión de la petición: usuario (`sub`), correo e identidades (`app_metadata.providers`). */
export type SesionAuth = { usuarioId: string; correo: string | null; proveedores: string[] };

/** La sesión de la petición, verificada con `getClaims()`; `null` sin sesión. */
export async function sesionActual(): Promise<SesionAuth | null> {
  const supabase = await crearClienteServidor();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims || typeof claims.sub !== "string" || claims.sub === "") return null;
  const proveedores = (claims.app_metadata as { providers?: unknown } | undefined)?.providers;
  return {
    usuarioId: claims.sub,
    correo: typeof claims.email === "string" && claims.email !== "" ? claims.email : null,
    proveedores: Array.isArray(proveedores) ? proveedores.filter((p): p is string => typeof p === "string") : [],
  };
}

/**
 * Vuelve a identificar al usuario con su contraseña (`signInWithPassword`).
 * Devuelve el `id` del usuario que entró: quien llama comprueba que sea el
 * de la sesión. La contraseña no se guarda ni se registra.
 */
export async function verificarContrasena(
  correo: string,
  contrasena: string,
): Promise<{ usuarioId: string; error: null } | { usuarioId: null; error: { codigo: string } }> {
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.auth.signInWithPassword({ email: correo, password: contrasena });
  if (error || !data.user) return { usuarioId: null, error: { codigo: error?.code ?? "desconocido" } };
  return { usuarioId: data.user.id, error: null };
}

/**
 * Canjea el `code` del regreso de Google y devuelve el usuario de la sesión
 * nueva, o `null` si el canje falló.
 */
export async function canjearCodigoConUsuario(codigo: string): Promise<string | null> {
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.auth.exchangeCodeForSession(codigo);
  return error || !data.user ? null : data.user.id;
}

/** `true` si la petición porta una sesión válida (cookies de Supabase). */
export async function haySesion(): Promise<boolean> {
  const supabase = await crearClienteServidor();
  const { data } = await supabase.auth.getClaims();
  return Boolean(data?.claims);
}

export async function cerrarSesion(): Promise<ResultadoAuth> {
  const supabase = await crearClienteServidor();
  const { error } = await supabase.auth.signOut();
  return aResultado(error);
}
