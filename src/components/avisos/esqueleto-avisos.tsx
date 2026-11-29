import { SlidersHorizontal } from "lucide-react";

/**
 * `/avisos` mientras llegan los avisos: cabecera, dos grupos con filas en la
 * forma de `FilaAviso` y, desde xl, la antelación por tipo. Rótulos reales
 * donde se conocen y bloques `linea` (radio `muestra`, pulso solo con
 * `motion-safe`) donde van títulos, detalles y cifras; nunca cifras
 * inventadas. Cada bloque va en una caja con el `leading` del texto que
 * reemplaza, para que al llegar los datos ningún renglón cambie de alto. Al
 * llegar, la lista entra con «Asentar».
 */

function Bloque({ className }: { className: string }) {
  return <span aria-hidden className={`inline-block max-w-full rounded-muestra bg-linea align-middle motion-safe:animate-pulse ${className}`} />;
}

type Fila = { titulo: string; detalle: string; monto: boolean; accion: boolean };

/** Misma rejilla que `FilaAviso`: `10px | flexible | auto` en móvil; `12px | 20px | flexible | auto | auto` desde md. */
function FilaEsqueleto({ titulo, detalle, monto, accion }: Fila) {
  return (
    <li className="grid grid-cols-[10px_minmax(0,1fr)_auto] gap-x-3 border-b border-linea py-3 md:grid-cols-[12px_20px_minmax(0,1fr)_auto_auto]">
      <span className="col-start-1 row-start-1 flex h-[22px] items-center">
        <span className="size-2 rounded-campo bg-linea" />
      </span>
      <span className="hidden md:col-start-2 md:row-start-1 md:flex md:pt-px">
        <Bloque className="size-5" />
      </span>
      <span className="col-start-2 row-start-1 min-w-0 text-cuerpo md:col-start-3">
        <Bloque className={`h-4 ${titulo}`} />
      </span>
      <span className="col-start-2 row-start-2 flex min-w-0 flex-col text-etiqueta md:col-start-3 md:col-end-5">
        <span>
          <Bloque className={`h-3 ${detalle}`} />
        </span>
        {/* El detalle largo de escritorio suele ocupar dos renglones. */}
        {accion && (
          <span className="hidden md:block">
            <Bloque className="h-3 w-40" />
          </span>
        )}
      </span>
      <span className="col-start-3 row-start-1 justify-self-end text-cifra-s md:col-start-4">{monto && <Bloque className="h-4 w-20" />}</span>
      <span className="col-start-3 row-start-2 justify-self-end text-right text-cifra-xs md:col-start-5 md:row-start-1 md:min-w-[110px] md:self-center">
        <Bloque className="h-3 w-10" />
      </span>
      {accion && (
        <span className="col-start-2 row-start-3 flex h-11 items-center justify-self-start md:col-start-5 md:row-start-2 md:justify-self-end">
          <Bloque className="h-3 w-16" />
        </span>
      )}
    </li>
  );
}

const GRUPOS: { rotulo: string; filas: Fila[] }[] = [
  {
    rotulo: "w-10",
    filas: [
      { titulo: "w-48", detalle: "w-56", monto: true, accion: true },
      { titulo: "w-40", detalle: "w-64", monto: true, accion: true },
      { titulo: "w-44", detalle: "w-52", monto: false, accion: true },
    ],
  },
  {
    rotulo: "w-24",
    filas: [
      { titulo: "w-36", detalle: "w-32", monto: true, accion: false },
      { titulo: "w-44", detalle: "w-40", monto: false, accion: false },
    ],
  },
];

/** Bloque de `AntelacionAvisos` (columna): casilla, rótulo, descripción, prefijo y tres opciones. */
function TipoEsqueleto({ rotulo }: { rotulo: string }) {
  return (
    <li className="flex flex-col gap-2 border-b border-linea py-4">
      <span className="grid min-h-11 grid-cols-[18px_minmax(0,1fr)] items-start gap-x-3 py-1">
        <span className="mt-0.5 size-[18px] rounded-muestra border border-linea" />
        <span className="flex flex-col">
          <span className="text-cuerpo">
            <Bloque className={`h-4 ${rotulo}`} />
          </span>
          <span className="text-etiqueta">
            <Bloque className="h-3 w-56" />
          </span>
        </span>
      </span>
      <span className="flex flex-wrap items-center gap-x-3 gap-y-2 pl-[30px]">
        <span className="text-etiqueta">
          <Bloque className="h-3 w-12" />
        </span>
        <span className="flex gap-2">
          <span className="h-9 w-24 rounded-campo border border-linea" />
          <span className="h-9 w-24 rounded-campo border border-linea" />
          <span className="h-9 w-20 rounded-campo border border-linea" />
        </span>
      </span>
    </li>
  );
}

export function EsqueletoAvisos() {
  return (
    <div aria-busy="true" className="flex flex-col gap-8">
      <span role="status" className="sr-only">
        Cargando tus avisos…
      </span>
      <header aria-hidden className="flex flex-col gap-1">
        <div className="flex items-start justify-between gap-6">
          <div className="flex flex-col gap-1">
            <h1 className="text-titulo-1">Avisos</h1>
            <p className="hidden text-etiqueta md:block">
              <Bloque className="h-3 w-16" />
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex size-11 items-center justify-center text-terciario xl:hidden">
              <SlidersHorizontal size={20} strokeWidth={1.5} />
            </span>
            {/* La caja de «Marcar todo como leído» (`Boton` secundario, 48 px). */}
            <span className="hidden h-12 items-center rounded-campo border border-linea px-6 text-cuerpo font-medium text-terciario md:inline-flex">
              Marcar todo como leído
            </span>
          </div>
        </div>
        <div className="flex items-center justify-between gap-3 md:hidden">
          <p className="text-etiqueta">
            <Bloque className="h-3 w-16" />
          </p>
          <span className="-mr-1 inline-flex h-11 items-center px-1 text-etiqueta font-semibold text-terciario">Marcar todo leído</span>
        </div>
      </header>

      <div aria-hidden className="flex flex-col gap-8 xl:grid xl:grid-cols-[minmax(0,1fr)_420px] xl:items-start xl:gap-12">
        <div className="flex min-w-0 flex-col gap-8">
          {GRUPOS.map((g) => (
            <section key={g.rotulo}>
              <div className="border-b border-raya pb-2 text-rotulo">
                <Bloque className={`h-3 ${g.rotulo}`} />
              </div>
              <ul>
                {g.filas.map((f) => (
                  <FilaEsqueleto key={f.titulo + f.detalle} {...f} />
                ))}
              </ul>
            </section>
          ))}
        </div>
        <section className="hidden xl:flex xl:flex-col">
          <div className="flex items-baseline justify-between gap-3 border-b border-raya pb-2">
            <span className="text-rotulo uppercase">Antelación por tipo</span>
            <span className="text-etiqueta">
              <Bloque className="h-3 w-28" />
            </span>
          </div>
          <ul>
            {["w-48", "w-36", "w-28", "w-52"].map((r) => (
              <TipoEsqueleto key={r} rotulo={r} />
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
