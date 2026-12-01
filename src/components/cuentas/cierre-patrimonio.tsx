import { CifraOculta } from "../privacidad/cifra-oculta";
import { pesos } from "./fila-cuenta";
import { SANGRIA_LISTA } from "./grupo-cuentas";

type Props = {
  /** Totales tal como los da la API; `pasivos` es la deuda positiva. `null`: oculto (SPEC 14). */
  activos: bigint | null;
  pasivos: bigint;
  /** Ya con su signo (N-24): se muestra tal cual. `null`: oculto (SPEC 14). */
  patrimonioNeto: bigint | null;
};

const FILA =
  "flex items-baseline justify-between gap-3 py-3 md:grid md:grid-cols-[minmax(0,1fr)_200px]";

/** Cierre de la lista: Activos, Pasivos y «Patrimonio neto» con doble raya. */
export function CierrePatrimonio({ activos, pasivos, patrimonioNeto }: Props) {
  return (
    <section aria-label="Patrimonio" className={SANGRIA_LISTA}>
      <div className={`${FILA} border-b border-linea`}>
        <span className="text-cuerpo text-secundario">Activos</span>
        {activos === null ? (
          <CifraOculta className="text-right text-cifra-s" />
        ) : (
          <span className="text-right font-mono text-cifra-s tabular-nums">{pesos(activos)}</span>
        )}
      </div>
      <div className={`${FILA} border-b border-linea`}>
        <span className="text-cuerpo text-secundario">Pasivos</span>
        <span className="text-right font-mono text-cifra-s tabular-nums text-salida-texto">{pesos(-pasivos)}</span>
      </div>
      <div className={`${FILA} doble-raya pt-4`}>
        <span className="text-[17px]/[22px] font-semibold md:text-titulo-2">Patrimonio neto</span>
        {patrimonioNeto === null ? (
          <CifraOculta className="whitespace-nowrap text-right text-cifra-l" />
        ) : (
          <span className="whitespace-nowrap text-right font-mono text-[28px]/[32px] font-medium tracking-[-0.02em] tabular-nums md:text-cifra-l">
            {pesos(patrimonioNeto)}
          </span>
        )}
      </div>
    </section>
  );
}
