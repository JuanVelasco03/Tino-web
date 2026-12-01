/**
 * Redacción de cifras de inversiones y patrimonio (SPEC 14). Funciones puras:
 * reciben el modelo de la web y, ocultas, devuelven el mismo modelo con esas
 * cifras en `null` y `oculto: true` en la raíz; reveladas, el modelo con
 * `oculto: false`. Ninguna cifra redactada se reemplaza por `0n`: un
 * componente que olvide el caso no compila, en vez de pintar un cero.
 *
 * Quien redacta es la página o la acción de servidor, justo después de pedir
 * los datos y antes de pasarlos a un componente: lo oculto no llega al HTML,
 * a la carga de React ni a DevTools.
 *
 * El dominio no importa `repositories/`: las cuentas, el resumen y la captura
 * se describen por la forma mínima que se redacta (genéricos); inversiones y
 * metas usan sus tipos de `domain/`.
 */
import type { InversionDetalle, InversionResumen, Inversiones, Operacion, Posicion } from "../inversion/tipos";
import type { Meta, MetaDetalle, Metas, TotalesMetas } from "../meta/tipos";

/** `T` con las claves `K` anulables. */
export type Anulable<T, K extends keyof T> = Omit<T, K> & { [P in K]: T[P] | null };

/* ── Cuentas ──────────────────────────────────────────────────────────── */

type CifrasInversionCuenta = { efectivo: bigint; valorMercado: bigint; tasa: bigint | null };

/** Lo que se redacta de una cuenta. */
export type CuentaRedactable = { tipo: string; saldo: bigint; inversion: CifrasInversionCuenta | null };

/** Una cuenta como la ven los componentes: en una inversión oculta, `saldo`, `efectivo` y `valorMercado` en `null`. */
export type CuentaVista<C extends CuentaRedactable> = Omit<C, "saldo" | "inversion"> & {
  saldo: bigint | null;
  inversion: Anulable<CifrasInversionCuenta, "efectivo" | "valorMercado"> | null;
};

type GrupoRedactable<C> = { total: bigint; cuentas: C[] };

/** Lo que se redacta de la lista de cuentas. */
export type ListaRedactable<C extends CuentaRedactable> = {
  activos: GrupoRedactable<C>;
  pasivos: GrupoRedactable<C>;
  patrimonioNeto: bigint;
};

/** La lista de cuentas redactada: el total «Activos» y el patrimonio, enteros, en `null`. */
export type ListaCuentasVista<C extends CuentaRedactable, L extends ListaRedactable<C>> = Omit<
  L,
  "activos" | "pasivos" | "patrimonioNeto"
> & {
  oculto: boolean;
  activos: { total: bigint | null; cuentas: CuentaVista<C>[] };
  pasivos: { total: bigint; cuentas: CuentaVista<C>[] };
  patrimonioNeto: bigint | null;
};

/** Una cuenta: solo las de tipo `inversion` pierden sus cifras. */
export function redactarCuenta<C extends CuentaRedactable>(cuenta: C, oculto: boolean): CuentaVista<C> {
  if (!oculto || cuenta.tipo !== "inversion") return cuenta;
  return {
    ...cuenta,
    saldo: null,
    inversion: cuenta.inversion && { efectivo: null, valorMercado: null, tasa: cuenta.inversion.tasa },
  };
}

/** Las filas de inversión, el total «Activos» y el patrimonio. Las demás filas y los pasivos se ven. */
export function redactarCuentas<C extends CuentaRedactable, L extends ListaRedactable<C>>(
  lista: L & ListaRedactable<C>,
  oculto: boolean,
): ListaCuentasVista<C, L> {
  return {
    ...lista,
    oculto,
    activos: {
      total: oculto ? null : lista.activos.total,
      cuentas: lista.activos.cuentas.map((c) => redactarCuenta(c, oculto)),
    },
    pasivos: { total: lista.pasivos.total, cuentas: lista.pasivos.cuentas.map((c) => redactarCuenta(c, oculto)) },
    patrimonioNeto: oculto ? null : lista.patrimonioNeto,
  };
}

/* ── Inversiones ──────────────────────────────────────────────────────── */

const CIFRAS_RESUMEN = ["valorMercado", "valorMercadoCop", "rendimiento", "rendimientoPorcentaje"] as const;
const CIFRAS_POSICION = [
  "cantidad",
  "costo",
  "costoPromedio",
  "valor",
  "valorCop",
  "rendimiento",
  "rendimientoCop",
  "rendimientoPorcentaje",
] as const;
const CIFRAS_DETALLE = [
  "valorMercado",
  "valorMercadoCop",
  "costo",
  "costoCop",
  "rendimiento",
  "rendimientoCop",
  "rendimientoPorcentaje",
  "efectivo",
  "efectivoCop",
] as const;
const CIFRAS_OPERACION = ["cantidad", "monto", "precioUnitario", "gananciaRealizada"] as const;

export type InversionResumenVista = Anulable<InversionResumen, (typeof CIFRAS_RESUMEN)[number]>;
export type InversionesVista = Omit<Inversiones, "inversiones"> & { oculto: boolean; inversiones: InversionResumenVista[] };

/** Una posición sin sus tenencias. Se ven precio, cotización, clase, símbolo y nombre. */
export type PosicionVista = Anulable<Posicion, (typeof CIFRAS_POSICION)[number]>;
export type InversionDetalleVista = Omit<Anulable<InversionDetalle, (typeof CIFRAS_DETALLE)[number]>, "posiciones"> & {
  oculto: boolean;
  posiciones: PosicionVista[];
};

export type OperacionVista = Anulable<Operacion, (typeof CIFRAS_OPERACION)[number]>;
export type OperacionesVista = { oculto: boolean; operaciones: OperacionVista[] };

/** Copia de `objeto` con `claves` en `null`. */
function anular<T extends object, K extends keyof T>(objeto: T, claves: readonly K[]): Anulable<T, K> {
  const copia = { ...objeto } as Record<string, unknown>;
  for (const clave of claves) copia[clave as string] = null;
  return copia as Anulable<T, K>;
}

/** Selector de inversiones: valor de mercado y rendimiento de cada una. Se ven nombre, moneda y TRM. */
export function redactarInversiones(inversiones: Inversiones, oculto: boolean): InversionesVista {
  return {
    ...inversiones,
    oculto,
    inversiones: oculto ? inversiones.inversiones.map((i) => anular(i, CIFRAS_RESUMEN)) : inversiones.inversiones,
  };
}

/** Una posición: cantidad × precio público daría el valor, así que la cantidad también se oculta. */
export function redactarPosicion(posicion: Posicion, oculto: boolean): PosicionVista {
  return oculto ? anular(posicion, CIFRAS_POSICION) : posicion;
}

/** Todas las cifras de la cuenta, de cada posición y del efectivo. Se conservan precios, cotización y TRM. */
export function redactarInversion(detalle: InversionDetalle, oculto: boolean): InversionDetalleVista {
  if (!oculto) return { ...detalle, oculto };
  return { ...anular(detalle, CIFRAS_DETALLE), oculto, posiciones: detalle.posiciones.map((p) => redactarPosicion(p, true)) };
}

/**
 * Monto, cantidad y precio por unidad de cada operación. También la ganancia
 * realizada: es una cifra de la inversión y, con el monto oculto, no tiene
 * referencia.
 */
export function redactarOperaciones(operaciones: readonly Operacion[], oculto: boolean): OperacionesVista {
  return { oculto, operaciones: oculto ? operaciones.map((o) => anular(o, CIFRAS_OPERACION)) : [...operaciones] };
}

/* ── Resumen ──────────────────────────────────────────────────────────── */

/** Lo que se redacta del resumen: el patrimonio completo y el puente del mes. */
export type ResumenRedactable = { patrimonio: object; cambioDelMes: object };

/** El resumen redactado: `patrimonio` (serie, hoy, variación) y `cambioDelMes` enteros en `null`. */
export type ResumenVista<R extends ResumenRedactable> = Omit<R, "patrimonio" | "cambioDelMes"> & {
  oculto: boolean;
  patrimonio: R["patrimonio"] | null;
  cambioDelMes: R["cambioDelMes"] | null;
};

/** «Patrimonio neto» (serie y cifras), «Cambio del mes» y el patrimonio de «Día uno». Ingresos, gastos y categorías se ven. */
export function redactarResumen<R extends ResumenRedactable>(resumen: R, oculto: boolean): ResumenVista<R> {
  return {
    ...resumen,
    oculto,
    patrimonio: oculto ? null : resumen.patrimonio,
    cambioDelMes: oculto ? null : resumen.cambioDelMes,
  };
}

/* ── Metas ────────────────────────────────────────────────────────────── */

/**
 * Una meta como la ven los componentes. Sus cifras ya eran anulables (sin
 * TRM): `oculto` distingue «oculto» de «sin dato». Solo las metas sobre una
 * cuenta de inversión se ocultan.
 */
export type MetaVista = Meta & { oculto: boolean };
export type MetaDetalleVista = MetaDetalle & { oculto: boolean };
export type TotalesMetasVista = Anulable<TotalesMetas, "avance">;
export type MetasVista = Omit<Metas, "totales" | "activas" | "cumplidas"> & {
  oculto: boolean;
  totales: TotalesMetasVista;
  activas: MetaVista[];
  cumplidas: MetaVista[];
};

function sobreInversion(m: Pick<Meta, "cuenta">): boolean {
  return m.cuenta.tipo === "inversion";
}

/** Avance, falta, porcentaje y ritmo de una meta sobre inversión; el resto se ve. */
export function redactarMetaLista(meta: Meta, oculto: boolean): MetaVista {
  if (!oculto || !sobreInversion(meta)) return { ...meta, oculto: false };
  return { ...meta, oculto: true, avance: null, falta: null, porcentaje: null, ritmo: null };
}

/** Metas: las de inversión pierden sus cifras, y el avance total si alguna activa es de inversión. */
export function redactarMetas(metas: Metas, oculto: boolean): MetasVista {
  const ocultarTotal = oculto && metas.activas.some(sobreInversion);
  return {
    ...metas,
    oculto,
    totales: { ...metas.totales, avance: ocultarTotal ? null : metas.totales.avance },
    activas: metas.activas.map((m) => redactarMetaLista(m, oculto)),
    cumplidas: metas.cumplidas.map((m) => redactarMetaLista(m, oculto)),
  };
}

/**
 * Detalle de una meta sobre inversión: además, el historial de valores, el
 * valor de mercado y los apartados (el saldo de la cuenta).
 */
export function redactarMeta(detalle: MetaDetalle, oculto: boolean): MetaDetalleVista {
  if (!oculto || !sobreInversion(detalle)) return { ...detalle, oculto: false };
  const base = { avance: null, falta: null, porcentaje: null, ritmo: null, inversion: null, apartados: null, oculto: true };
  if (detalle.modo === "cuenta") {
    return { ...detalle, ...base, historial: detalle.historial.map((f) => ({ ...f, valor: null, variacion: null })) };
  }
  return { ...detalle, ...base, historial: detalle.historial.map((f) => ({ ...f })) };
}

/* ── Captura ──────────────────────────────────────────────────────────── */

/** Lo que se redacta de la captura: el saldo de las cuentas. */
export type CapturaRedactable<C extends CuentaRedactable> = { cuentas: C[] };

export type CapturaVista<C extends CuentaRedactable, D extends CapturaRedactable<C>> = Omit<D, "cuentas"> & {
  oculto: boolean;
  cuentas: CuentaVista<C>[];
};

/** El saldo de las fichas de cuentas de inversión. Los demás saldos se ven. */
export function redactarCaptura<C extends CuentaRedactable, D extends CapturaRedactable<C>>(
  captura: D & CapturaRedactable<C>,
  oculto: boolean,
): CapturaVista<C, D> {
  return { ...captura, oculto, cuentas: captura.cuentas.map((c) => redactarCuenta(c, oculto)) };
}
