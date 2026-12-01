"use client";

import type { MouseEvent } from "react";
import { useFormStatus } from "react-dom";
import { Boton } from "@/components/boton";
import { urlInicio, type ModoVentana, type ResultadoVentana } from "@/domain/autenticacion/ventana";
import { useVentanaGoogle } from "./usar-ventana-google";

/** Google en ventana emergente (SPEC 15). */
export type VentanaBotonGoogle = {
  modo: ModoVentana;
  /** Al revelar: la ruta a la que volver (se valida con `destinoPermitido`). */
  destino?: string;
  /** Llega el aviso de `/auth/listo`. */
  alTerminar: (resultado: ResultadoVentana) => void;
};

function Contenido({ esperando, alPulsar }: { esperando: boolean; alPulsar?: (evento: MouseEvent<HTMLButtonElement>) => void }) {
  const { pending } = useFormStatus();
  return (
    <Boton
      type="submit"
      variante="secundario"
      disabled={pending}
      onClick={alPulsar}
      className="h-[52px]! w-full justify-center gap-3 font-semibold"
    >
      <span
        aria-hidden="true"
        className="flex size-5 items-center justify-center rounded-full border border-current text-[12px] font-bold"
      >
        G
      </span>
      {pending ? "Abriendo Google…" : esperando ? "Esperando a Google…" : "Continuar con Google"}
    </Boton>
  );
}

function BotonConVentana({
  accion,
  ventana,
  esperandoInicial,
}: {
  accion: () => Promise<void>;
  ventana: VentanaBotonGoogle;
  esperandoInicial: boolean;
}) {
  const { esperando, abrir } = useVentanaGoogle(ventana.modo, ventana.alTerminar);

  // Sincrónico en el clic, o el navegador bloquea la ventana. Si la bloquea,
  // el formulario sigue su envío: la server action redirige como siempre.
  function alPulsar(evento: MouseEvent<HTMLButtonElement>) {
    if (abrir(urlInicio(ventana.modo, ventana.destino))) evento.preventDefault();
  }

  return (
    <form action={accion}>
      <Contenido esperando={esperando || esperandoInicial} alPulsar={alPulsar} />
    </form>
  );
}

type Props = {
  /** Server action que inicia el flujo por redirección (el verificador PKCE queda en cookies). */
  accion: () => Promise<void>;
  /** Abre Google en una ventana aparte; sin ella, o si se bloquea, la redirección de `accion`. */
  ventana?: VentanaBotonGoogle;
  /** Solo en `/estilos`: la muestra del botón esperando. */
  esperandoInicial?: boolean;
};

/**
 * «Continuar con Google». Con `ventana`, abre Google en una ventana emergente
 * (una pestaña nueva en el celular) y dice «Esperando a Google…» sin dejar de
 * ser pulsable, para volver a abrirla. Sin `ventana`, redirige la pestaña.
 */
export function BotonGoogle({ accion, ventana, esperandoInicial = false }: Props) {
  if (ventana) return <BotonConVentana accion={accion} ventana={ventana} esperandoInicial={esperandoInicial} />;
  return (
    <form action={accion}>
      <Contenido esperando={esperandoInicial} />
    </form>
  );
}
