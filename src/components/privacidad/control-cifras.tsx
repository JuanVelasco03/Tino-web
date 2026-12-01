"use client";

import { useEffect, useSyncExternalStore, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { rutaRevelar } from "@/domain/privacidad/destino";
import type { EstadoCifras } from "@/services/privacidad";

type Props = {
  estado: EstadoCifras;
  /** Ruta de la pantalla, con su consulta: abre el panel encima y es el destino al revelar. */
  ruta: string;
  /** Server action que borra el permiso; llega por prop desde la página. */
  ocultar: (ruta: string) => Promise<void>;
  className?: string;
};

const MINUTO = 60 * 1000;

/** Minutos enteros que faltan, hacia arriba: «10 min» recién revelado, «1 min» al final. */
function minutosRestantes(hasta: string, ahora: number): number {
  return Math.max(1, Math.ceil((new Date(hasta).getTime() - ahora) / MINUTO));
}

function suscribirReloj(avisar: () => void) {
  const intervalo = setInterval(avisar, 5000);
  return () => clearInterval(intervalo);
}

/**
 * Minutos que faltan para `hasta`, al día cada pocos segundos. En el servidor
 * (y al hidratar) `null`: leer la hora al prerenderizar rompe el build de
 * Next 16 y además no coincidiría con la del navegador.
 */
function useMinutos(hasta: string | null): number | null {
  const leer = () => (hasta === null ? null : minutosRestantes(hasta, Date.now()));
  return useSyncExternalStore(suscribirReloj, leer, () => null);
}

const ACCION =
  "inline-flex h-11 items-center gap-2 text-cuerpo font-semibold text-marca-texto underline decoration-transparent decoration-1 underline-offset-4 hover:decoration-current disabled:cursor-not-allowed disabled:text-terciario";

/**
 * Control de las cifras ocultas (SPEC 14), en la cabecera de Cuentas,
 * Inversiones, Resumen y Metas. Oculto: «Revelar cifras» abre el panel
 * (`?revelar=1`). Revelado: «Ocultar cifras · 9 min» borra el permiso. Al
 * vencer, refresca la página y el servidor la pinta oculta; al volver desde
 * el historial (bfcache), también.
 */
export function ControlCifras({ estado, ruta, ocultar, className = "" }: Props) {
  const router = useRouter();
  const [pendiente, iniciar] = useTransition();
  const hasta = estado.revelado ? estado.hasta : null;
  const minutos = useMinutos(hasta);

  useEffect(() => {
    if (hasta === null) return;
    const espera = Math.max(0, new Date(hasta).getTime() - Date.now()) + 1000;
    const temporizador = setTimeout(() => router.refresh(), espera);
    return () => clearTimeout(temporizador);
  }, [hasta, router]);

  useEffect(() => {
    function alMostrar(evento: PageTransitionEvent) {
      if (evento.persisted) router.refresh();
    }
    window.addEventListener("pageshow", alMostrar);
    return () => window.removeEventListener("pageshow", alMostrar);
  }, [router]);

  if (!estado.revelado) {
    return (
      <Link href={rutaRevelar(ruta)} scroll={false} className={`${ACCION} ${className}`}>
        <Eye size={18} strokeWidth={1.5} aria-hidden />
        Revelar cifras
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={() => iniciar(() => ocultar(ruta))}
      disabled={pendiente}
      className={`${ACCION} ${className}`}
    >
      <EyeOff size={18} strokeWidth={1.5} aria-hidden />
      <span>
        Ocultar cifras
        {minutos !== null && (
          <>
            {" · "}
            <span className="font-mono tabular-nums">{minutos}</span> min
          </>
        )}
      </span>
    </button>
  );
}
