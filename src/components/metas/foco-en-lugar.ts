"use client";

import { useEffect, useRef } from "react";

/**
 * Para un bloque que reemplaza en su sitio al botón que lo abrió (`PedirEliminar`
 * → `BloqueEliminar`): sin esto, el botón pulsado desaparece y el foco cae en
 * `body`. Al abrir, el foco va al último botón del lugar («Cancelar», la salida
 * segura) y el bloque se desplaza a la vista; al cerrar, vuelve al primero (el
 * vínculo que lo abrió). Solo reacciona a cambios, no al montar.
 */
export function useFocoEnLugar(abierto: boolean) {
  const lugar = useRef<HTMLDivElement>(null);
  const previo = useRef(abierto);

  useEffect(() => {
    if (previo.current === abierto) return;
    previo.current = abierto;
    const el = lugar.current;
    if (!el) return;
    const botones = el.querySelectorAll<HTMLButtonElement>("button");
    const destino = abierto ? botones[botones.length - 1] : botones[0];
    destino?.focus({ preventScroll: true });
    if (abierto) {
      const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({
        block: "nearest",
        behavior: reducido ? "auto" : "smooth",
      });
    }
  }, [abierto]);

  return lugar;
}
