import { describe, expect, it } from "vitest";
import type { InversionDetalle, Inversiones, Operacion, Posicion } from "../inversion/tipos";
import type { FilaValor, Meta, MetaDetalle, Metas } from "../meta/tipos";
import {
  redactarCaptura,
  redactarCuentas,
  redactarInversion,
  redactarInversiones,
  redactarMeta,
  redactarMetas,
  redactarOperaciones,
  redactarResumen,
} from "./redactar";

/** Todos los `bigint` de un valor, recorriéndolo entero: lo que llegaría al componente. */
function bigints(valor: unknown, encontrados: bigint[] = []): bigint[] {
  if (typeof valor === "bigint") encontrados.push(valor);
  else if (Array.isArray(valor)) for (const v of valor) bigints(v, encontrados);
  else if (valor !== null && typeof valor === "object") for (const v of Object.values(valor)) bigints(v, encontrados);
  return encontrados;
}

/** Falla si alguna cifra secreta sigue en el modelo redactado. */
function sinSecretos(modelo: unknown, secretos: readonly bigint[]) {
  const quedan = bigints(modelo);
  for (const s of secretos) expect(quedan, `quedó ${s}`).not.toContain(s);
}

/* ── Cuentas ──────────────────────────────────────────────────────────── */

type CuentaPrueba = {
  id: string;
  nombre: string;
  tipo: "efectivo" | "banco" | "tarjeta_credito" | "inversion";
  saldo: bigint;
  saldoInicial: bigint;
  inversion: { efectivo: bigint; valorMercado: bigint; tasa: bigint | null } | null;
};

const NUBANK: CuentaPrueba = { id: "n", nombre: "Nubank", tipo: "banco", saldo: 2_500_000n, saldoInicial: 0n, inversion: null };
const ETORO: CuentaPrueba = {
  id: "e",
  nombre: "eToro",
  tipo: "inversion",
  saldo: 76_895_778n,
  saldoInicial: 0n,
  inversion: { efectivo: 1_866_405n, valorMercado: 1_866_405_00n, tasa: 412_000n },
};
const VISA: CuentaPrueba = { id: "v", nombre: "Visa", tipo: "tarjeta_credito", saldo: 1_284_300n, saldoInicial: 0n, inversion: null };

const LISTA = {
  fechaSaldos: "2026-11-30",
  activos: { total: 79_395_778n, cuentas: [NUBANK, ETORO] },
  pasivos: { total: 1_284_300n, cuentas: [VISA] },
  patrimonioNeto: 78_111_478n,
  trm: null,
  trmDesactualizada: false,
};

describe("redactarCuentas", () => {
  it("oculta las filas de inversión, el total «Activos» y el patrimonio", () => {
    const r = redactarCuentas(LISTA, true);
    expect(r.oculto).toBe(true);
    expect(r.activos.total).toBeNull();
    expect(r.patrimonioNeto).toBeNull();
    const etoro = r.activos.cuentas[1];
    expect(etoro.saldo).toBeNull();
    expect(etoro.inversion).toEqual({ efectivo: null, valorMercado: null, tasa: 412_000n });
    sinSecretos(r, [ETORO.saldo, 1_866_405n, 1_866_405_00n, LISTA.activos.total, LISTA.patrimonioNeto]);
  });

  it("deja ver las demás filas y los pasivos", () => {
    const r = redactarCuentas(LISTA, true);
    expect(r.activos.cuentas[0]).toEqual(NUBANK);
    expect(r.pasivos).toEqual(LISTA.pasivos);
    expect(r.fechaSaldos).toBe(LISTA.fechaSaldos);
  });

  it("revelada, devuelve el modelo con oculto: false", () => {
    const r = redactarCuentas(LISTA, false);
    expect(r).toEqual({ ...LISTA, oculto: false });
  });
});

/* ── Inversiones ──────────────────────────────────────────────────────── */

const POSICION: Posicion = {
  activoId: "a1",
  simbolo: "VOO",
  nombre: "Vanguard S&P 500 ETF",
  cantidad: "6.25",
  costo: 3_111_00n,
  costoPromedio: 497_76n,
  precio: 562_40n,
  precioFecha: "2026-11-27",
  precioOrigen: "cierre",
  precioCotizadoEn: "2026-11-27T21:00:00Z",
  precioVencido: false,
  precioAnterior: { precio: 560_00n, fecha: "2026-11-26" },
  cotizacion: "automatica",
  clase: "etf",
  valor: 3_515_00n,
  valorCop: 14_481_800n,
  rendimiento: 404_00n,
  rendimientoCop: 1_664_480n,
  rendimientoPorcentaje: 1298,
};

const TRM = { valor: 412_000n, vigenteDesde: "2026-11-30", vigenteHasta: "2026-11-30", fuente: "SFC" };

const DETALLE: InversionDetalle = {
  id: "e",
  nombre: "eToro",
  moneda: "USD",
  fechaHoy: "2026-11-30",
  trm: TRM,
  trmDesactualizada: false,
  valorMercado: 18_664_05n,
  valorMercadoCop: 76_895_886n,
  costo: 15_000_00n,
  costoCop: 61_800_000n,
  rendimiento: 3_664_05n,
  rendimientoCop: 15_095_886n,
  rendimientoPorcentaje: 2442,
  efectivo: 1_200_00n,
  efectivoCop: 4_944_000n,
  posiciones: [POSICION],
  archivadaEn: null,
};

const INVERSIONES: Inversiones = {
  fechaHoy: "2026-11-30",
  trm: TRM,
  trmDesactualizada: false,
  inversiones: [
    { id: "e", nombre: "eToro", moneda: "USD", valorMercado: 18_664_05n, valorMercadoCop: 76_895_886n, rendimiento: 3_664_05n, rendimientoPorcentaje: 2442 },
    { id: "t", nombre: "Trii", moneda: "COP", valorMercado: 65_295_432n, valorMercadoCop: 65_295_432n, rendimiento: 5_295_432n, rendimientoPorcentaje: 882 },
  ],
};

const OPERACION: Operacion = {
  id: "o1",
  activo: { id: "a1", simbolo: "VOO", nombre: "Vanguard S&P 500 ETF" },
  clase: "venta",
  cantidad: "1.5",
  monto: 843_60n,
  precioUnitario: 562_40n,
  fecha: "2026-11-20",
  gananciaRealizada: 97_00n,
  creadoEn: "2026-11-20T15:00:00Z",
  actualizadoEn: "2026-11-20T15:00:00Z",
};

describe("redactarInversiones", () => {
  it("oculta el valor de mercado y el rendimiento de cada inversión; deja nombre, moneda y TRM", () => {
    const r = redactarInversiones(INVERSIONES, true);
    expect(r.oculto).toBe(true);
    expect(r.trm).toEqual(TRM);
    for (const i of r.inversiones) {
      expect(i).toMatchObject({ valorMercado: null, valorMercadoCop: null, rendimiento: null, rendimientoPorcentaje: null });
    }
    expect(r.inversiones.map((i) => i.nombre)).toEqual(["eToro", "Trii"]);
    sinSecretos(r, [18_664_05n, 76_895_886n, 3_664_05n, 65_295_432n, 5_295_432n]);
  });

  it("revelada, devuelve el modelo con oculto: false", () => {
    expect(redactarInversiones(INVERSIONES, false)).toEqual({ ...INVERSIONES, oculto: false });
  });
});

describe("redactarInversion", () => {
  it("oculta las cifras de la cuenta, de cada posición y del efectivo", () => {
    const r = redactarInversion(DETALLE, true);
    expect(r.oculto).toBe(true);
    expect(r).toMatchObject({
      valorMercado: null,
      valorMercadoCop: null,
      costo: null,
      costoCop: null,
      rendimiento: null,
      rendimientoCop: null,
      rendimientoPorcentaje: null,
      efectivo: null,
      efectivoCop: null,
    });
    expect(r.posiciones[0]).toMatchObject({
      cantidad: null,
      costo: null,
      costoPromedio: null,
      valor: null,
      valorCop: null,
      rendimiento: null,
      rendimientoCop: null,
      rendimientoPorcentaje: null,
    });
    sinSecretos(r, [
      DETALLE.valorMercado,
      DETALLE.valorMercadoCop!,
      DETALLE.costo,
      DETALLE.costoCop!,
      DETALLE.rendimiento,
      DETALLE.rendimientoCop!,
      DETALLE.efectivo,
      DETALLE.efectivoCop!,
      POSICION.costo,
      POSICION.costoPromedio,
      POSICION.valor,
      POSICION.valorCop!,
      POSICION.rendimiento,
      POSICION.rendimientoCop!,
    ]);
  });

  it("conserva precio, cotización, clase, símbolo, nombre y TRM", () => {
    const p = redactarInversion(DETALLE, true).posiciones[0];
    expect(p).toMatchObject({
      simbolo: "VOO",
      nombre: POSICION.nombre,
      precio: POSICION.precio,
      precioOrigen: "cierre",
      precioFecha: POSICION.precioFecha,
      precioCotizadoEn: POSICION.precioCotizadoEn,
      precioVencido: false,
      precioAnterior: POSICION.precioAnterior,
      cotizacion: "automatica",
      clase: "etf",
    });
    expect(redactarInversion(DETALLE, true).trm).toEqual(TRM);
  });

  it("revelada, devuelve el modelo con oculto: false", () => {
    expect(redactarInversion(DETALLE, false)).toEqual({ ...DETALLE, oculto: false });
  });
});

describe("redactarOperaciones", () => {
  it("oculta monto, cantidad, precio por unidad y ganancia realizada", () => {
    const r = redactarOperaciones([OPERACION], true);
    expect(r.oculto).toBe(true);
    expect(r.operaciones[0]).toMatchObject({ cantidad: null, monto: null, precioUnitario: null, gananciaRealizada: null });
    expect(r.operaciones[0]).toMatchObject({ id: "o1", clase: "venta", fecha: "2026-11-20", activo: OPERACION.activo });
    sinSecretos(r, [OPERACION.monto, OPERACION.precioUnitario, OPERACION.gananciaRealizada!]);
  });

  it("revelada, las deja tal cual", () => {
    expect(redactarOperaciones([OPERACION], false)).toEqual({ oculto: false, operaciones: [OPERACION] });
  });
});

/* ── Resumen ──────────────────────────────────────────────────────────── */

const RESUMEN = {
  mes: "2026-11",
  ingresos: { actual: 8_000_000n, anterior: 7_500_000n },
  gastos: { actual: 3_200_000n, anterior: 2_900_000n },
  categorias: [{ nombre: "Mercado", monto: 900_000n }],
  patrimonio: { hoy: 78_111_478n, serie: [{ fecha: "2026-10-31", patrimonio: 74_000_000n }], variacionSerie: 4_111_478n },
  cambioDelMes: {
    fechaAnterior: "2026-10-31",
    fechaCierre: "2026-11-30",
    patrimonioAnterior: 74_000_000n,
    resultado: 4_800_000n,
    revaluacion: 1_200_000n,
    otrosCambios: -1_888_522n,
    patrimonioCierre: 78_111_478n,
  },
};

describe("redactarResumen", () => {
  it("oculta el patrimonio completo y el cambio del mes; deja ingresos, gastos y categorías", () => {
    const r = redactarResumen(RESUMEN, true);
    expect(r.oculto).toBe(true);
    expect(r.patrimonio).toBeNull();
    expect(r.cambioDelMes).toBeNull();
    expect(r.ingresos).toEqual(RESUMEN.ingresos);
    expect(r.gastos).toEqual(RESUMEN.gastos);
    expect(r.categorias).toEqual(RESUMEN.categorias);
    sinSecretos(r, [78_111_478n, 74_000_000n, 4_111_478n, 4_800_000n, 1_200_000n, -1_888_522n]);
  });

  it("revelado, devuelve el modelo con oculto: false", () => {
    expect(redactarResumen(RESUMEN, false)).toEqual({ ...RESUMEN, oculto: false });
  });
});

/* ── Metas ────────────────────────────────────────────────────────────── */

const CUENTA_NUBANK = { id: "n", nombre: "Nubank", tipo: "banco", moneda: "COP" } as const;
const CUENTA_ETORO = { id: "e", nombre: "eToro", tipo: "inversion", moneda: "USD" } as const;

const VIAJE: Meta = {
  id: "viaje",
  nombre: "Viaje",
  modo: "apartado",
  cuenta: CUENTA_NUBANK,
  objetivo: 1_800_000n,
  avance: 600_000n,
  falta: 1_200_000n,
  porcentaje: 3333,
  fechaMeta: "2026-12-15",
  cumplidaEl: null,
  uso: null,
  ritmo: { tipo: "dias", falta: 1_200_000n, dias: 15, vencida: false },
  creadaEl: "2026-09-20",
  archivadaEn: null,
};

const RETIRO: Meta = {
  ...VIAJE,
  id: "retiro",
  nombre: "Retiro",
  modo: "cuenta",
  cuenta: CUENTA_ETORO,
  objetivo: 400_000_000n,
  avance: 76_895_886n,
  falta: 323_104_114n,
  porcentaje: 1922,
  fechaMeta: "2040-01",
  ritmo: { tipo: "meses", falta: 323_104_114n, meses: 157, cuotaMensual: 2_057_988n, vencida: false },
};

const METAS: Metas = {
  fechaHoy: "2026-11-30",
  trm: null,
  totales: { avance: 77_495_886n, objetivo: 401_800_000n, incompleto: false },
  activas: [VIAJE, RETIRO],
  cumplidas: [],
};

const VALORES: FilaValor[] = [
  { tipo: "cierre", fecha: "2026-10-31", valor: 74_000_000n, variacion: null, trm: null },
  { tipo: "hoy", fecha: "2026-11-30", valor: 76_895_886n, variacion: 2_895_886n, trm: null },
];

const DETALLE_RETIRO: MetaDetalle = {
  ...RETIRO,
  modo: "cuenta",
  historial: VALORES,
  apartados: null,
  inversion: { valorMercado: 18_664_05n, moneda: "USD", trm: null },
};

describe("redactarMetas", () => {
  it("oculta las metas sobre inversión y el avance total si alguna activa lo es", () => {
    const r = redactarMetas(METAS, true);
    expect(r.oculto).toBe(true);
    expect(r.totales).toEqual({ avance: null, objetivo: 401_800_000n, incompleto: false });
    const retiro = r.activas[1];
    expect(retiro).toMatchObject({ oculto: true, avance: null, falta: null, porcentaje: null, ritmo: null, objetivo: 400_000_000n });
    sinSecretos(r, [76_895_886n, 323_104_114n, 2_057_988n, 77_495_886n]);
  });

  it("deja ver las metas que no son de inversión", () => {
    const r = redactarMetas(METAS, true);
    expect(r.activas[0]).toEqual({ ...VIAJE, oculto: false });
  });

  it("sin metas de inversión activas, el avance total se ve", () => {
    const r = redactarMetas({ ...METAS, activas: [VIAJE], cumplidas: [RETIRO] }, true);
    expect(r.totales.avance).toBe(METAS.totales.avance);
    expect(r.cumplidas[0].avance).toBeNull();
  });

  it("reveladas, devuelve el modelo con oculto: false", () => {
    const r = redactarMetas(METAS, false);
    expect(r.totales).toEqual(METAS.totales);
    expect(r.activas).toEqual([
      { ...VIAJE, oculto: false },
      { ...RETIRO, oculto: false },
    ]);
  });
});

describe("redactarMeta", () => {
  it("oculta avance, ritmo, historial de valores y valor de mercado", () => {
    const r = redactarMeta(DETALLE_RETIRO, true);
    expect(r).toMatchObject({ oculto: true, avance: null, falta: null, porcentaje: null, ritmo: null, inversion: null });
    expect(r.historial).toEqual([
      { ...VALORES[0], valor: null, variacion: null },
      { ...VALORES[1], valor: null, variacion: null },
    ]);
    sinSecretos(r, [76_895_886n, 74_000_000n, 2_895_886n, 18_664_05n, 323_104_114n]);
  });

  it("una meta que no es de inversión se ve entera", () => {
    const detalle: MetaDetalle = { ...VIAJE, modo: "apartado", historial: [], apartados: null, inversion: null };
    expect(redactarMeta(detalle, true)).toEqual({ ...detalle, oculto: false });
  });

  it("revelada, devuelve el modelo con oculto: false", () => {
    expect(redactarMeta(DETALLE_RETIRO, false)).toEqual({ ...DETALLE_RETIRO, oculto: false });
  });
});

/* ── Captura ──────────────────────────────────────────────────────────── */

describe("redactarCaptura", () => {
  const DATOS = { captura: { fechaHoy: "2026-11-30", gastosHoy: 18_500n }, cuentas: [NUBANK, ETORO, VISA], trm: null };

  it("oculta el saldo de las cuentas de inversión; los demás se ven", () => {
    const r = redactarCaptura(DATOS, true);
    expect(r.oculto).toBe(true);
    expect(r.cuentas[0]).toEqual(NUBANK);
    expect(r.cuentas[1].saldo).toBeNull();
    expect(r.cuentas[2]).toEqual(VISA);
    expect(r.captura).toEqual(DATOS.captura);
    sinSecretos(r, [ETORO.saldo, 1_866_405n, 1_866_405_00n]);
  });

  it("revelada, deja los saldos", () => {
    expect(redactarCaptura(DATOS, false)).toEqual({ ...DATOS, oculto: false });
  });
});
