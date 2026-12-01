"use client";

import { useEffect } from "react";
import type { AvisoAuth } from "@/domain/autenticacion/ventana";
import { MensajeError } from "../mensaje-error";
import { publicarAviso } from "./usar-ventana-google";

export const MENSAJE_LISTO = "Listo. Ya puedes cerrar esta ventana.";
export const MENSAJE_LISTO_ERROR = "No pudimos confirmar con Google. Cierra esta ventana e inténtalo de nuevo.";

type Props = {
  /** Resultado del regreso de Google; `null` si la consulta no es válida (no avisa ni cierra). */
  aviso: AvisoAuth | null;
  /** Avisar a la pestaña de Tino y cerrar la ventana. En `/estilos`, `false`: solo la muestra. */
  avisar?: boolean;
};

/**
 * Contenido de `/auth/listo` (SPEC 15): al montar avisa por el canal
 * `tino-auth` y llama a `window.close()`. Si el navegador no deja cerrar la
 * ventana, queda a la vista el mensaje: «Listo…» o, con error, que lo intente
 * de nuevo.
 */
export function AvisoVentana({ aviso, avisar = true }: Props) {
  useEffect(() => {
    if (!avisar || !aviso) return;
    publicarAviso(aviso);
    window.close();
  }, [aviso, avisar]);

  return aviso?.resultado === "ok" ? (
    <p role="status" className="text-cuerpo">
      {MENSAJE_LISTO}
    </p>
  ) : (
    <MensajeError mensaje={MENSAJE_LISTO_ERROR} />
  );
}
