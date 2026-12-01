"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { destinoPermitido, rutaRevelar } from "@/domain/privacidad/destino";
import type { EstadoRevelar } from "@/components/privacidad/panel-revelar";
import * as privacidad from "@/services/privacidad";

/** Valida la forma de FormData: solo cadenas. */
function texto(datos: FormData, campo: string): string {
  const valor = datos.get(campo);
  return typeof valor === "string" ? valor : "";
}

/** Solo la ruta, sin consulta: lo que se revalida. */
function rutaSola(destino: string): string {
  return destino.split("?")[0];
}

/**
 * Revela con la contraseña de la sesión. Correcta: escribe el permiso y
 * vuelve a la pantalla sin el panel. Incorrecta: «Contraseña incorrecta.»
 * bajo el campo. La contraseña no se guarda ni se registra.
 */
export async function revelarConContrasena(_estado: EstadoRevelar, datos: FormData): Promise<EstadoRevelar> {
  const destino = destinoPermitido(texto(datos, "destino"));
  const resultado = await privacidad.revelarConContrasena(texto(datos, "contrasena"));
  if (!resultado.ok) return { error: resultado.mensaje };
  revalidatePath(rutaSola(destino));
  redirect(destino);
}

async function origen(): Promise<string> {
  const cabeceras = await headers();
  return cabeceras.get("origin") ?? `http://${cabeceras.get("host")}`;
}

/** Manda a Google con `prompt: "select_account"`; regresa por `/auth/revelar`. */
export async function revelarConGoogle(destino: string): Promise<void> {
  const seguro = destinoPermitido(typeof destino === "string" ? destino : null);
  const url = await privacidad.urlRevelarConGoogle(await origen(), seguro);
  redirect(url ?? rutaRevelar(seguro, "google"));
}

/** «Ocultar cifras»: borra el permiso y la pantalla vuelve a «••••». */
export async function ocultarCifras(ruta: string): Promise<void> {
  await privacidad.ocultar();
  revalidatePath(rutaSola(destinoPermitido(typeof ruta === "string" ? ruta : null)));
}
