"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import { AvisoVentana } from "@/components/acceso/aviso-ventana";
import { BotonGoogle } from "@/components/acceso/boton-google";
import { Boton } from "@/components/boton";
import { FilaCuenta } from "@/components/cuentas/fila-cuenta";
import { TablaPosiciones } from "@/components/inversiones/tabla-posiciones";
import { CifraOculta } from "@/components/privacidad/cifra-oculta";
import { ControlCifras } from "@/components/privacidad/control-cifras";
import { PanelRevelar, type AccionesRevelar } from "@/components/privacidad/panel-revelar";
import type { InversionDetalle, Posicion } from "@/domain/inversion/tipos";
import { redactarCuenta, redactarInversion } from "@/domain/privacidad/redactar";
import type { MetodosRevelar } from "@/services/privacidad";
import type { Cuenta } from "@/services/cuentas";

const ZONA = "America/Bogota";
const HOY = "2026-11-30";
const TRM = { valor: 412_000n, vigenteDesde: HOY, vigenteHasta: HOY, fuente: "Superintendencia Financiera de Colombia" };

const ETORO_CUENTA: Cuenta = {
  id: "etoro-privacidad",
  nombre: "eToro",
  tipo: "inversion",
  moneda: "USD",
  naturaleza: "activo",
  detalle: null,
  saldo: 76_895_886n,
  saldoInicial: 0n,
  tarjeta: null,
  inversion: { efectivo: 1_200_00n, valorMercado: 18_664_05n, tasa: 412_000n },
  archivadaEn: null,
};

const VOO: Posicion = {
  activoId: "voo",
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
  precioAnterior: null,
  cotizacion: "automatica",
  clase: "etf",
  valor: 3_515_00n,
  valorCop: 14_481_800n,
  rendimiento: 404_00n,
  rendimientoCop: 1_664_480n,
  rendimientoPorcentaje: 1298,
};

const ETORO: InversionDetalle = {
  id: "etoro-privacidad",
  nombre: "eToro",
  moneda: "USD",
  fechaHoy: HOY,
  trm: TRM,
  trmDesactualizada: false,
  valorMercado: 4_715_00n,
  valorMercadoCop: 19_425_800n,
  costo: 3_111_00n,
  costoCop: 12_817_320n,
  rendimiento: 404_00n,
  rendimientoCop: 1_664_480n,
  rendimientoPorcentaje: 1298,
  efectivo: 1_200_00n,
  efectivoCop: 4_944_000n,
  posiciones: [VOO],
  archivadaEn: null,
};

async function esperar(): Promise<void> {
  await new Promise((resolver) => setTimeout(resolver, 500));
}

const ACCIONES_REVELAR: AccionesRevelar = {
  contrasena: async () => {
    await esperar();
    return { error: "Contraseña incorrecta." };
  },
  google: async () => {
    await esperar();
  },
};

async function ocultar(): Promise<void> {
  await esperar();
}

async function irAGoogle(): Promise<void> {
  await esperar();
}

const METODOS: Record<"contrasena" | "google" | "ambos", MetodosRevelar> = {
  contrasena: { contrasena: true, google: false },
  google: { contrasena: false, google: true },
  ambos: { contrasena: true, google: true },
};

/** Vencimiento de la muestra revelada, fijado la primera vez que se lee en el navegador. */
let hastaMuestra: string | null = null;

function leerHasta(): string {
  // Revelado hace un minuto: «· 9 min».
  hastaMuestra ??= new Date(Date.now() + 9 * 60 * 1000 + 30 * 1000).toISOString();
  return hastaMuestra;
}

function sinSuscripcion() {
  return () => {};
}

function Etiqueta({ children }: { children: ReactNode }) {
  return <div className="mb-3 font-mono text-rotulo text-marca-texto">{children}</div>;
}

/**
 * Cifras ocultas (SPEC 14): «••••», el control en sus dos estados, el panel
 * para revelar en sus tres variantes, el botón de Google esperando la
 * ventana y `/auth/listo` en sus dos resultados (SPEC 15), y una fila de
 * Cuentas y una de posiciones redactadas.
 */
export function MuestraPrivacidad({ sufijo }: { sufijo: string }) {
  const [panel, setPanel] = useState<keyof typeof METODOS | null>(null);
  // Solo en el navegador: leer la hora al prerenderizar `/estilos` (estática) rompe el build de Next 16.
  const hasta = useSyncExternalStore(sinSuscripcion, leerHasta, () => null);

  return (
    <div className="flex flex-col gap-12">
      <div>
        <Etiqueta>CifraOculta · toma el tamaño de la cifra que reemplaza</Etiqueta>
        <div className="flex flex-wrap items-baseline gap-6">
          <CifraOculta className="text-cifra-l" />
          <CifraOculta className="text-cifra-m" />
          <CifraOculta className="text-cifra-s" />
          <CifraOculta className="text-cifra-xs text-secundario" />
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <Etiqueta>ControlCifras · oculto y revelado</Etiqueta>
        <div className="flex flex-wrap gap-6">
          <ControlCifras estado={{ revelado: false }} ruta="/estilos" ocultar={ocultar} />
          {hasta && <ControlCifras estado={{ revelado: true, hasta }} ruta="/estilos" ocultar={ocultar} />}
        </div>
      </div>

      <div>
        <Etiqueta>PanelRevelar · contraseña (cualquiera da «Contraseña incorrecta.»), Google y ambas</Etiqueta>
        <div className="flex flex-wrap gap-3">
          <Boton variante="secundario" onClick={() => setPanel("contrasena")}>
            Con contraseña
          </Boton>
          <Boton variante="secundario" onClick={() => setPanel("google")}>
            Solo Google
          </Boton>
          <Boton variante="secundario" onClick={() => setPanel("ambos")}>
            Ambas
          </Boton>
        </div>
        {panel && (
          <PanelRevelar
            key={`${panel}-${sufijo}`}
            ruta="/estilos"
            metodos={METODOS[panel]}
            acciones={ACCIONES_REVELAR}
            errorGoogle={panel === "google"}
            alCerrar={() => setPanel(null)}
            conVentana={false}
          />
        )}
      </div>

      <div>
        <Etiqueta>BotonGoogle · esperando la ventana de Google (sigue pulsable)</Etiqueta>
        <div className="max-w-[380px]">
          <BotonGoogle accion={irAGoogle} esperandoInicial />
        </div>
      </div>

      <div>
        <Etiqueta>/auth/listo · AvisoVentana, bien y con error (si el navegador no deja cerrar la ventana)</Etiqueta>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-hoja border border-linea bg-superficie p-6">
            <AvisoVentana aviso={{ modo: "revelar", resultado: "ok" }} avisar={false} />
          </div>
          <div className="rounded-hoja border border-linea bg-superficie p-6">
            <AvisoVentana aviso={{ modo: "revelar", resultado: "error" }} avisar={false} />
          </div>
        </div>
      </div>

      <div>
        <Etiqueta>Fila de Cuentas · inversión redactada (sin valor en dólares)</Etiqueta>
        <ul className="divide-y divide-linea rounded-hoja border border-linea bg-superficie px-4 md:px-6">
          <FilaCuenta cuenta={redactarCuenta({ ...ETORO_CUENTA, id: `etoro-${sufijo}` }, true)} />
        </ul>
      </div>

      <div>
        <Etiqueta>Posiciones redactadas · se ven precio y cotización (tabla desde 1280 px, lista por debajo)</Etiqueta>
        <TablaPosiciones detalle={redactarInversion(ETORO, true)} zona={ZONA} />
      </div>
    </div>
  );
}
