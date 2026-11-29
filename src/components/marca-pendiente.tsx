"use client";

import { useLinkStatus } from "next/link";

/**
 * Dentro del enlace de una fila de un maestro-detalle (un préstamo, una meta):
 * mientras llega su detalle (cambiar el parámetro no vuelve a mostrar
 * `loading.tsx`), deja una marca que la página lee con
 * `group-has-[[data-pendiente]]/<grupo>` para atenuar el detalle viejo. El
 * nombre del grupo acota la marca a su página.
 */
export function MarcaPendiente() {
  const { pending } = useLinkStatus();
  // `hidden`: fuera del flujo de la fila (no suma renglón ni `gap`); `:has()` la ve igual.
  return pending ? <span data-pendiente aria-hidden className="hidden" /> : null;
}
