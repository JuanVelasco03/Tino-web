"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import type { MetodosRevelar } from "@/services/privacidad";
import { useFocoDeRegreso } from "@/lib/foco-de-regreso";
import { BotonGoogle } from "../acceso/boton-google";
import { Boton } from "../boton";
import { CampoSubrayado } from "../campo-subrayado";
import { MensajeError } from "../mensaje-error";
import { PanelLateral, type ControlPanel } from "../panel-lateral";

export type EstadoRevelar = { error: string | null };

/** Server actions; llegan por prop desde la página (los componentes no importan `app/`). */
export type AccionesRevelar = {
  /** Lee `contrasena` y `destino`; si es correcta, escribe el permiso y redirige al destino. */
  contrasena: (estado: EstadoRevelar, datos: FormData) => Promise<EstadoRevelar>;
  /** Manda a Google; regresa por `/auth/revelar?destino=<ruta>`. */
  google: (destino: string) => Promise<void>;
};

type Props = {
  /** Ruta de la pantalla, sin `revelar`: a dónde volver al revelar o al cerrar. */
  ruta: string;
  metodos: MetodosRevelar;
  acciones: AccionesRevelar;
  /** Volvió de Google con error (`&error=google`). */
  errorGoogle?: boolean;
  /** Tras cerrar. Por defecto vuelve a `ruta` (en `/estilos`, cierra la muestra). */
  alCerrar?: () => void;
};

export const MENSAJE_ERROR_GOOGLE = "No pudimos confirmar con Google. Inténtalo de nuevo.";

/**
 * Panel para revelar las cifras (SPEC 14), abierto por URL (`?revelar=1`).
 * Volver a identificarse con el proveedor (RN-20): la contraseña si la cuenta
 * tiene identidad `email`, «Continuar con Google» si tiene `google`, ambas si
 * tiene las dos. Revela por 10 minutos.
 */
export function PanelRevelar({ ruta, metodos, acciones, errorGoogle = false, alCerrar }: Props) {
  const router = useRouter();
  const panel = useRef<ControlPanel>(null);
  const formulario = useRef<HTMLFormElement>(null);
  const devolverFoco = useFocoDeRegreso();
  const [estado, enviar, pendiente] = useActionState(acciones.contrasena, { error: null });

  // El foco va a la contraseña, que es la tarea (el panel enfoca el diálogo antes).
  useEffect(() => {
    formulario.current?.querySelector<HTMLInputElement>("input[type=password]")?.focus({ preventScroll: true });
  }, []);

  async function cerrar() {
    await panel.current?.cerrar();
    devolverFoco();
    if (alCerrar) alCerrar();
    else router.replace(ruta, { scroll: false });
  }

  const ninguno = !metodos.contrasena && !metodos.google;

  return (
    <PanelLateral ref={panel} titulo="Revelar cifras" alSolicitarCierre={() => void cerrar()}>
      <div className="flex flex-col gap-6">
        <p className="text-cuerpo text-secundario">
          Las cifras de inversiones y patrimonio se ven durante 10 minutos. Para verlas, vuelve a identificarte.
        </p>

        {metodos.contrasena && (
          <form ref={formulario} action={enviar} className="flex flex-col gap-4">
            <input type="hidden" name="destino" value={ruta} />
            <CampoSubrayado
              etiqueta="Contraseña"
              name="contrasena"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              required
              error={estado.error ?? undefined}
            />
            <Boton type="submit" disabled={pendiente} className="w-full justify-center">
              {pendiente ? "Comprobando…" : "Revelar cifras"}
            </Boton>
          </form>
        )}

        {metodos.contrasena && metodos.google && (
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
            <span className="h-px bg-linea" />
            <span className="text-etiqueta font-normal text-secundario">o con Google</span>
            <span className="h-px bg-linea" />
          </div>
        )}

        {metodos.google && (
          <div className="flex flex-col gap-3">
            <BotonGoogle accion={acciones.google.bind(null, ruta)} />
            {errorGoogle && <MensajeError mensaje={MENSAJE_ERROR_GOOGLE} />}
            <p className="text-etiqueta font-normal text-secundario">
              Si Google ya tiene tu sesión abierta, bastará con elegir la cuenta.
              {metodos.contrasena && " La contraseña da más garantía."}
            </p>
          </div>
        )}

        {ninguno && (
          <p className="text-cuerpo text-secundario">Tu cuenta no tiene con qué volver a identificarse. Cierra sesión y vuelve a entrar.</p>
        )}
      </div>
    </PanelLateral>
  );
}
