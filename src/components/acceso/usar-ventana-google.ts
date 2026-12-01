"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CANAL_AUTH,
  esAvisoAuth,
  NOMBRE_VENTANA,
  OPCIONES_VENTANA,
  type AvisoAuth,
  type ModoVentana,
  type ResultadoVentana,
} from "@/domain/autenticacion/ventana";

/**
 * Transporte del aviso entre pestañas del mismo origen (SPEC 15):
 * `BroadcastChannel` y, sin él, el evento `storage` de `localStorage` con una
 * clave efímera que borra quien la lee. No por `window.opener`: Google corta
 * el vínculo con la ventana que lo abrió (`Cross-Origin-Opener-Policy`).
 */
function hayBroadcastChannel(): boolean {
  return typeof BroadcastChannel !== "undefined";
}

function hayLocalStorage(): boolean {
  try {
    return typeof localStorage !== "undefined" && localStorage !== null;
  } catch {
    return false;
  }
}

/** `true` si este navegador puede recibir el aviso; si no, se usa la redirección. */
export function hayCanalAuth(): boolean {
  return hayBroadcastChannel() || hayLocalStorage();
}

/** Publica el aviso para la pestaña que espera. Solo el resultado: nunca tokens ni rutas. */
export function publicarAviso(aviso: AvisoAuth): void {
  if (hayBroadcastChannel()) {
    const canal = new BroadcastChannel(CANAL_AUTH);
    canal.postMessage(aviso);
    canal.close();
    return;
  }
  try {
    // Borrar antes garantiza el evento `storage` aunque quedara el mismo valor.
    localStorage.removeItem(CANAL_AUTH);
    localStorage.setItem(CANAL_AUTH, JSON.stringify(aviso));
  } catch {
    // Sin almacenamiento: la ventana dice que ya se puede cerrar y nada más.
  }
}

function leerGuardado(valor: string | null): unknown {
  if (valor === null) return null;
  try {
    return JSON.parse(valor);
  } catch {
    return null;
  }
}

type VentanaGoogle = {
  /** Hay una ventana abierta y la pestaña escucha el canal. */
  esperando: boolean;
  /**
   * Abre (o reutiliza) la ventana con `url`; sincrónico en el clic. `false` si
   * el navegador la bloqueó o no hay canal: entonces toca la redirección.
   */
  abrir: (url: string) => boolean;
};

/**
 * Abre Google en una ventana emergente y espera el aviso de `/auth/listo`.
 * Solo escucha mientras espera, y solo avisos de su `modo`; al recibir uno,
 * deja de escuchar y llama a `alTerminar`. Las demás pestañas de Tino no
 * están suscritas.
 */
export function useVentanaGoogle(modo: ModoVentana, alTerminar: (resultado: ResultadoVentana) => void): VentanaGoogle {
  const [esperando, setEsperando] = useState(false);
  const limpiar = useRef<(() => void) | null>(null);
  const terminar = useRef(alTerminar);

  useEffect(() => {
    terminar.current = alTerminar;
  }, [alTerminar]);

  const dejarDeEscuchar = useCallback(() => {
    limpiar.current?.();
    limpiar.current = null;
  }, []);

  useEffect(() => dejarDeEscuchar, [dejarDeEscuchar]);

  const escuchar = useCallback(() => {
    if (limpiar.current) return;

    const recibir = (valor: unknown): boolean => {
      if (!esAvisoAuth(valor) || valor.modo !== modo) return false;
      dejarDeEscuchar();
      setEsperando(false);
      terminar.current(valor.resultado);
      return true;
    };

    const canal = hayBroadcastChannel() ? new BroadcastChannel(CANAL_AUTH) : null;
    if (canal) canal.onmessage = (evento: MessageEvent) => void recibir(evento.data);

    const alAlmacenar = (evento: StorageEvent) => {
      if (evento.key !== CANAL_AUTH || evento.newValue === null) return;
      if (recibir(leerGuardado(evento.newValue))) {
        try {
          localStorage.removeItem(CANAL_AUTH);
        } catch {
          // Nada que borrar.
        }
      }
    };
    window.addEventListener("storage", alAlmacenar);

    limpiar.current = () => {
      canal?.close();
      window.removeEventListener("storage", alAlmacenar);
    };
  }, [modo, dejarDeEscuchar]);

  const abrir = useCallback(
    (url: string) => {
      if (!hayCanalAuth()) return false;
      const ventana = window.open(url, NOMBRE_VENTANA, OPCIONES_VENTANA);
      if (!ventana) return false;
      escuchar();
      setEsperando(true);
      return true;
    },
    [escuchar],
  );

  return { esperando, abrir };
}
