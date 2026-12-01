import { anchoBarra, textoPorcentaje } from "@/domain/meta/presentacion";

type Props = {
  /** Centésimas de la API; `null` sin TRM (barra vacía). */
  porcentaje: number | null;
  /** Cifras ocultas (SPEC 14): barra sin relleno, leída como «Cifra oculta». */
  oculto?: boolean;
  /** 4 px en la lista, 8 px en el detalle. */
  alto: "lista" | "detalle";
  /** Cumplida: relleno en secundario. */
  cumplida?: boolean;
};

/**
 * Barra de avance de una meta: pista en `linea`, relleno en tinta (secundario
 * si está cumplida), radio de muestra. El ancho topa en 100 % aunque la meta lo
 * pase. Se lee como imagen: «25,3 % del objetivo». Oculta, sin relleno.
 */
export function BarraAvance({ porcentaje, alto, cumplida = false, oculto = false }: Props) {
  return (
    <div
      role="img"
      aria-label={oculto ? "Avance oculto" : `${textoPorcentaje(porcentaje)} del objetivo`}
      className={`w-full overflow-hidden rounded-muestra bg-linea ${alto === "lista" ? "h-1" : "h-2"}`}
    >
      <div className={`h-full rounded-muestra ${cumplida ? "bg-secundario" : "bg-texto"}`} style={{ width: `${oculto ? 0 : anchoBarra(porcentaje)}%` }} />
    </div>
  );
}
