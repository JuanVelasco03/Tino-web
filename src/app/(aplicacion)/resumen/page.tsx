import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { NavegacionMes } from "@/components/movimientos/navegacion-mes";
import { CambioDelMes } from "@/components/resumen/cambio-del-mes";
import { CifrasMes } from "@/components/resumen/cifras-mes";
import { DiaUno } from "@/components/resumen/dia-uno";
import { EsqueletoResumen } from "@/components/resumen/esqueleto-resumen";
import { GastoCategorias } from "@/components/resumen/gasto-categorias";
import { PatrimonioNeto } from "@/components/resumen/grafica-patrimonio";
import { esMes, formatearMes, formatearNombreMes, formatearRango } from "@/domain/fecha/formato";
import { redactarResumen } from "@/domain/privacidad/redactar";
import { limitesMes } from "@/domain/resumen/navegacion";
import { obtenerResumen } from "@/services/resumen";
import { piezasCifras } from "../privacidad/cifras";

export const metadata = { title: "Resumen · Tino" };

function texto(valor: string | string[] | undefined): string | undefined {
  return typeof valor === "string" ? valor : undefined;
}

const ROTULO = <p className="text-rotulo uppercase text-secundario">Resumen del mes</p>;

/**
 * Resumen de un mes. `?mes=YYYY-MM` elige el mes (sin él, el actual según la
 * API). Un mes mal formado, inexistente o futuro vuelve a `/resumen`. Todas
 * las cifras llegan calculadas: la página solo las presenta. El patrimonio
 * (serie, cifras y cambio del mes) llega oculto salvo con el permiso de
 * revelado (SPEC 14); `?revelar=1` abre el panel para revelarlo.
 */
export default async function PaginaResumen({ searchParams }: PageProps<"/resumen">) {
  const parametros = await searchParams;
  const mesPedido = texto(parametros.mes);
  if (mesPedido !== undefined && !esMes(mesPedido)) redirect("/resumen");
  const cifras = await piezasCifras("/resumen", parametros);

  // La `key` por mes hace que cambiar de mes (misma ruta, otro `?mes=`) vuelva
  // a mostrar el esqueleto en vez de dejar el mes anterior quieto hasta que llegue la API.
  return (
    <>
      <Suspense key={mesPedido ?? "actual"} fallback={<EsqueletoResumen mes={mesPedido} />}>
        <ContenidoResumen mesPedido={mesPedido} oculto={cifras.oculto} control={cifras.control} />
      </Suspense>
      {cifras.panel}
    </>
  );
}

async function ContenidoResumen({ mesPedido, oculto, control }: { mesPedido: string | undefined; oculto: boolean; control: ReactNode }) {
  // Se redacta antes de pasar nada a un componente: lo oculto no llega al navegador.
  const r = redactarResumen(await obtenerResumen(mesPedido), oculto);

  if (!r.tieneMovimientos) {
    return (
      <div className="flex max-w-[1440px] flex-col gap-6 md:gap-8">
        <header className="flex flex-col gap-1">
          {ROTULO}
          <h1 className="text-titulo-1">{formatearMes(r.mes)}</h1>
          {r.cuentasActivas > 0 && <div className="-mb-2 flex">{control}</div>}
        </header>
        <DiaUno cuentasActivas={r.cuentasActivas} inicio={r.inicio} fechaHoy={r.fechaHoy} patrimonioHoy={r.patrimonio?.hoy ?? null} />
      </div>
    );
  }

  const { actual, hayAnterior, haySiguiente } = limitesMes(r);
  const movimientos = r.cantidadMovimientos === 1 ? "movimiento" : "movimientos";

  return (
    // Tope de 1440 px: en pantallas muy anchas, el rótulo y su cifra no se separan más de lo que se puede comparar.
    <div className="asentar flex max-w-[1440px] flex-col gap-8 md:gap-12">
      <header className="flex flex-col gap-1 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
        <div className="flex flex-col gap-1">
          {ROTULO}
          <NavegacionMes mes={r.mes} actual={actual} ruta="/resumen" hayAnterior={hayAnterior} haySiguiente={haySiguiente} variante="titulo" />
        </div>
        <div className="flex flex-col gap-1 lg:items-end lg:pb-3">
          <p className="text-etiqueta font-normal text-secundario">
            {formatearRango(r.desde, r.hasta)} · <span className="font-mono tabular-nums">{r.cantidadMovimientos}</span> {movimientos} · comparado
            con {formatearNombreMes(r.mesAnterior)}
          </p>
          <div className="-mb-2 flex lg:-mb-3">{control}</div>
        </div>
      </header>

      <CifrasMes ingresos={r.ingresos} gastos={r.gastos} resultado={r.resultado} mesAnterior={r.mesAnterior} />

      <GastoCategorias categorias={r.categorias} sinCategoria={r.sinCategoria} gastos={r.gastos} mes={r.mes} mesAnterior={r.mesAnterior} />

      {/* Lado a lado solo desde xl: con el menú lateral, un tercio de lg (216 px) parte los rótulos del puente. */}
      <div className="flex flex-col gap-8 md:gap-12 xl:grid xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] xl:items-start">
        <PatrimonioNeto patrimonio={r.patrimonio} mes={r.mes} />
        <CambioDelMes cambio={r.cambioDelMes} mes={r.mes} esActual={r.mes === actual} />
      </div>
    </div>
  );
}
