import type { ReactNode } from "react";
import { Plus } from "lucide-react";
import { subtituloInversion } from "@/domain/inversion/presentacion";
import type { InversionDetalle } from "@/domain/inversion/tipos";
import { EnlaceTexto } from "../enlace-texto";
import { LineaTrm } from "../linea-trm";
import { rutaNueva } from "./rutas";

type Props = {
  detalle: Pick<InversionDetalle, "id" | "nombre" | "moneda" | "archivadaEn" | "trm" | "trmDesactualizada">;
  /** `ControlCifras` de la página (SPEC 14), bajo el subtítulo. */
  control?: ReactNode;
};

/**
 * Cabecera del detalle (N-05 a N-07): «Inversiones», el subtítulo y, a la
 * derecha, «+ Nueva inversión» (escritorio) como enlace de texto: abrir una
 * cuenta es raro; la acción diaria, «Registrar operación», es la que pesa. Bajo el título, la TRM aplicada
 * con fecha y fuente, solo en USD. En móvil, el subtítulo sin «· activo» y la
 * TRM va bajo las cifras (la pone la página).
 */
export function CabeceraInversion({ detalle, control }: Props) {
  const archivada = detalle.archivadaEn !== null;
  return (
    <header className="flex flex-col gap-1">
      <div className="flex items-end justify-between gap-6">
        <h1 className="text-titulo-1">Inversiones</h1>
        {!archivada && (
          <div className="hidden shrink-0 md:block">
            <EnlaceTexto href={rutaNueva(detalle.id)} scroll={false}>
              <Plus size={16} strokeWidth={1.5} aria-hidden />
              Nueva inversión
            </EnlaceTexto>
          </div>
        )}
      </div>
      <div className="flex flex-col gap-1 lg:flex-row lg:items-start lg:justify-between lg:gap-6">
        <p className="text-etiqueta font-normal text-secundario">
          <span className="hidden md:inline">{subtituloInversion(detalle)}</span>
          <span className="md:hidden">{subtituloInversion(detalle, true)}</span>
        </p>
        {detalle.moneda === "USD" && (
          <LineaTrm trm={detalle.trm} desactualizada={detalle.trmDesactualizada} className="hidden lg:flex lg:text-right" />
        )}
      </div>
      {control && <div className="-mb-2 flex">{control}</div>}
    </header>
  );
}
