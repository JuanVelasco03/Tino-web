import { Plus } from "lucide-react";

/**
 * `/metas` y `/metas/archivadas` mientras llegan las metas: cabecera, lista y
 * (desde md) el detalle, con la forma de `FilaMeta` y `DetalleMeta`. Rótulos
 * reales donde se conocen y bloques `linea` (radio `muestra`, pulso solo con
 * `motion-safe`) donde van nombres y cifras; nunca cifras inventadas. Cada
 * bloque va en una caja con el `leading` del texto que reemplaza, para que al
 * llegar los datos ningún renglón cambie de alto. Al llegar, la página entra
 * con «Asentar».
 */

function Bloque({ className }: { className: string }) {
  return <span aria-hidden className={`inline-block max-w-full rounded-muestra bg-linea align-middle motion-safe:animate-pulse ${className}`} />;
}

/* ── Lista ── */

function FilaEsqueleto({ nombre, archivada }: { nombre: string; archivada: boolean }) {
  return (
    <li className="flex flex-col gap-2 border-b border-linea px-2 py-3">
      <span className="flex items-baseline justify-between gap-3">
        <span className="text-cuerpo">
          <Bloque className={`h-4 ${nombre}`} />
        </span>
        <span className="text-cifra-xs">
          <Bloque className="h-3 w-10" />
        </span>
      </span>
      {/* Móvil: el avance grande antes de la barra. */}
      <span className="flex items-baseline justify-between gap-3 md:hidden">
        <span className="text-cifra-m">
          <Bloque className="h-5 w-28" />
        </span>
        <span className="text-etiqueta">
          <Bloque className="h-3 w-20" />
        </span>
      </span>
      <span className="h-1 w-full rounded-muestra bg-linea" />
      <span className="hidden items-baseline justify-between gap-3 md:flex">
        <span className="text-cifra-xs">
          <Bloque className="h-3 w-36" />
        </span>
        <span className="text-etiqueta">
          <Bloque className="h-3 w-20" />
        </span>
      </span>
      <span className="flex items-center justify-between gap-3 text-etiqueta md:hidden">
        <span>
          <Bloque className="h-3 w-24" />
        </span>
        <span>
          <Bloque className="h-3 w-20" />
        </span>
      </span>
      {/* Las activas llevan el ritmo corto en móvil; las archivadas, no. */}
      {!archivada && (
        <span className="text-etiqueta md:hidden">
          <Bloque className="h-3 w-48" />
        </span>
      )}
    </li>
  );
}

const NOMBRES = ["w-32", "w-24", "w-40"] as const;

function ListaEsqueleto({ archivada }: { archivada: boolean }) {
  return (
    <section aria-hidden className={archivada ? "border-t border-raya" : ""}>
      {!archivada && <div className="border-b border-raya px-2 pb-2 text-rotulo uppercase">Activas</div>}
      <ul>
        {NOMBRES.map((n) => (
          <FilaEsqueleto key={n} nombre={n} archivada={archivada} />
        ))}
      </ul>
    </section>
  );
}

/* ── Detalle ── */

const FILA = "flex items-baseline justify-between gap-3 border-b border-linea py-2";

const CONDICIONES = [
  ["Cuenta asociada", "w-36"],
  ["Objetivo", "w-20"],
  ["Fecha meta", "w-20"],
  ["Creada", "w-24"],
] as const;

const COLUMNAS = "grid-cols-[minmax(0,1fr)_96px_104px] @md:grid-cols-[64px_minmax(0,1fr)_120px_130px]";

function FilaHistorialEsqueleto() {
  return (
    <li className={`grid ${COLUMNAS} min-h-12 items-baseline gap-3 border-b border-linea px-2 py-3`}>
      <span className="hidden text-cifra-xs @md:block">
        <Bloque className="h-3 w-12" />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="text-cuerpo">
          <Bloque className="h-4 w-36" />
        </span>
        <span className="text-cifra-xs @md:hidden">
          <Bloque className="h-3 w-12" />
        </span>
      </span>
      <span className="text-right text-cifra-s">
        <Bloque className="h-4 w-16" />
      </span>
      <span className="text-right text-cifra-s">
        <Bloque className="h-4 w-20" />
      </span>
    </li>
  );
}

function DetalleEsqueleto() {
  return (
    <div aria-hidden className="@container flex flex-col gap-8">
      <div className="flex flex-col gap-1 border-b border-raya pb-4">
        <span className="text-etiqueta">
          <Bloque className="h-3 w-44" />
        </span>
        <span className="text-titulo-2">
          <Bloque className="h-5 w-40" />
        </span>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-x-3">
          <span className="text-cifra-l">
            <Bloque className="h-7 w-40" />
          </span>
          <span className="text-cifra-m">
            <Bloque className="h-5 w-28" />
          </span>
        </div>
        <span className="h-2 w-full rounded-muestra bg-linea" />
        <div className="flex items-baseline justify-between gap-x-3 text-cifra-xs">
          <span>
            <Bloque className="h-3 w-12" />
          </span>
          <span>
            <Bloque className="h-3 w-28" />
          </span>
        </div>
      </div>

      <p className="text-cuerpo">
        <Bloque className="h-4 w-80" />
      </p>

      <div className="grid gap-8 @4xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] @4xl:items-start">
        <section className="@container min-w-0">
          <div className={`grid ${COLUMNAS} items-baseline gap-3 border-b border-raya px-2 pb-2 text-rotulo uppercase text-secundario`}>
            <span className="hidden @md:block">Fecha</span>
            <span>Historial</span>
            <span className="text-right">
              <Bloque className="h-3 w-14" />
            </span>
            <span className="text-right">
              <Bloque className="h-3 w-16" />
            </span>
          </div>
          <ul>
            <FilaHistorialEsqueleto />
            <FilaHistorialEsqueleto />
          </ul>
        </section>
        <div className="flex flex-col gap-6">
          <div>
            {CONDICIONES.map(([rotulo, valor]) => (
              <div key={rotulo} className={FILA}>
                <span className="text-etiqueta font-normal text-secundario">{rotulo}</span>
                <span className="text-cuerpo">
                  <Bloque className={`h-4 ${valor}`} />
                </span>
              </div>
            ))}
          </div>
          {/* Acciones (48 px) y «Eliminar meta…» (44 px): sus cajas, sin rótulos de botón. */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-2 md:flex-row">
              <span className="h-12 rounded-campo bg-linea motion-safe:animate-pulse md:w-40" />
              <span className="h-12 rounded-campo border border-linea md:w-32" />
            </div>
            <span className="h-11" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Cabecera, lista y detalle de `/metas` (o de las archivadas), sin datos. */
export function EsqueletoMetas({ archivadas = false }: { archivadas?: boolean }) {
  return (
    <div aria-busy="true" className="flex flex-col gap-8">
      <span role="status" className="sr-only">
        {archivadas ? "Cargando tus metas archivadas…" : "Cargando tus metas…"}
      </span>
      {archivadas ? (
        <header className="flex flex-col items-start gap-1">
          {/* La caja de «‹ Metas» (`EnlaceTexto`, 44 px). */}
          <span aria-hidden className="h-11" />
          <h1 className="text-titulo-1">Metas archivadas</h1>
        </header>
      ) : (
        <header className="flex flex-col gap-1">
          <div className="flex items-end justify-between gap-6">
            <h1 className="text-titulo-1">
              <span className="md:hidden">Metas</span>
              <span className="hidden md:inline">Metas de ahorro</span>
            </h1>
            {/* Móvil: la caja del `+` (44 px). */}
            <span aria-hidden className="-mr-2 size-11 shrink-0 md:hidden" />
            {/* El botón real llega con la página; aquí solo su caja, para que nada salte. */}
            <span
              aria-hidden
              className="hidden h-12 items-center gap-3 rounded-campo border border-linea bg-superficie px-6 text-cuerpo font-medium text-terciario md:inline-flex"
            >
              <Plus size={18} strokeWidth={1.5} />
              Nueva meta
            </span>
          </div>
          <p className="text-etiqueta">
            <Bloque className="h-3 w-64" />
          </p>
        </header>
      )}

      <div className="flex flex-col gap-8 xl:grid xl:grid-cols-[360px_minmax(0,1fr)] xl:items-start xl:gap-12">
        <ListaEsqueleto archivada={archivadas} />
        <div className="hidden min-w-0 md:block">
          <DetalleEsqueleto />
        </div>
      </div>
    </div>
  );
}
