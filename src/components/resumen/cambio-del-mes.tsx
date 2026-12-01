import { useId } from "react";
import { formatearDinero } from "@/domain/dinero/formato";
import { formatearFechaSinAnio, formatearNombreMes } from "@/domain/fecha/formato";
import type { Resumen } from "@/services/resumen";
import { CifraOculta } from "../privacidad/cifra-oculta";

type Props = {
  /** `null`: oculto (SPEC 14). */
  cambio: Resumen["cambioDelMes"] | null;
  /** `"YYYY-MM"` del mes consultado. */
  mes: string;
  /** En el mes actual el cierre se rotula «Patrimonio a hoy». */
  esActual: boolean;
};

function pesos(monto: bigint, signo = false): string {
  return formatearDinero({ monto, moneda: "COP" }, { omitirCOP: true, signoMas: signo });
}

const FILA = "flex items-baseline justify-between gap-3";

function CambioOculto({ mes, esActual }: Omit<Props, "cambio">) {
  const titulo = useId();
  return (
    <section aria-labelledby={titulo}>
      <h2 id={titulo} className="border-b border-raya pb-2 text-rotulo uppercase">
        Cambio en {formatearNombreMes(mes)}
      </h2>
      <dl>
        {["Patrimonio al inicio", "Resultado del mes", "Otros cambios"].map((rotulo, i) => (
          <div key={rotulo} className={`${FILA} border-b border-linea py-3`}>
            <dt className={`text-cuerpo ${i === 0 ? "text-secundario" : ""}`}>{rotulo}</dt>
            <dd>
              <CifraOculta className="text-cifra-s" />
            </dd>
          </div>
        ))}
        <div className={`${FILA} doble-raya pt-3 pb-2`}>
          <dt className="text-cuerpo font-semibold">{esActual ? "Patrimonio a hoy" : "Patrimonio al cierre"}</dt>
          <dd>
            <CifraOculta className="text-cifra-s font-semibold" />
          </dd>
        </div>
      </dl>
    </section>
  );
}

/**
 * Puente del patrimonio del mes (N-43, N-44, N-46, N-47): anterior +
 * resultado + revaluación de inversiones + otros cambios = cierre. Las cifras
 * llegan de la API; la web no suma. La revaluación solo aparece si no es 0
 * (SPEC 10, N-73). Todo en tinta, negativo con `−`. Oculto (SPEC 14): las
 * filas con «••••», sin la de revaluación (su sola presencia dice algo).
 */
export function CambioDelMes({ cambio, mes, esActual }: Props) {
  if (cambio === null) return <CambioOculto mes={mes} esActual={esActual} />;
  return <CambioVisible cambio={cambio} mes={mes} esActual={esActual} />;
}

function CambioVisible({ cambio, mes, esActual }: Props & { cambio: NonNullable<Props["cambio"]> }) {
  const filas = [
    { rotulo: `Patrimonio al ${formatearFechaSinAnio(cambio.fechaAnterior)}`, cifra: pesos(cambio.patrimonioAnterior), tenue: true },
    { rotulo: "Resultado del mes", cifra: pesos(cambio.resultado, true), tenue: false },
    ...(cambio.revaluacion === 0n
      ? []
      : [{ rotulo: "Revaluación de inversiones", cifra: pesos(cambio.revaluacion, true), tenue: false }]),
    { rotulo: "Otros cambios", cifra: pesos(cambio.otrosCambios, true), tenue: false },
  ];
  const titulo = useId();
  const cierre = esActual ? "Patrimonio a hoy" : `Patrimonio al ${formatearFechaSinAnio(cambio.fechaCierre)}`;

  return (
    <section aria-labelledby={titulo}>
      <h2 id={titulo} className="border-b border-raya pb-2 text-rotulo uppercase">
        Cambio en {formatearNombreMes(mes)}
      </h2>
      <dl>
        {filas.map((f) => (
          <div key={f.rotulo} className={`${FILA} border-b border-linea py-3`}>
            <dt className={`text-cuerpo ${f.tenue ? "text-secundario" : ""}`}>{f.rotulo}</dt>
            <dd className="font-mono text-cifra-s tabular-nums">{f.cifra}</dd>
          </div>
        ))}
        <div className={`${FILA} doble-raya pt-3 pb-2`}>
          <dt className="text-cuerpo font-semibold">{cierre}</dt>
          <dd className="font-mono text-cifra-s font-semibold tabular-nums">{pesos(cambio.patrimonioCierre)}</dd>
        </div>
      </dl>
    </section>
  );
}
