type Props = {
  /** Tamaño, peso y color de la cifra a la que reemplaza (`text-cifra-m`, `font-semibold`…). */
  className?: string;
};

/**
 * Cifra oculta (SPEC 14): «••••» en la tipografía de cifras, en lugar de un
 * monto de inversiones o patrimonio que no llegó al navegador. Toma el tamaño
 * de la cifra que reemplaza; se anuncia como «Cifra oculta».
 */
export function CifraOculta({ className = "" }: Props) {
  return (
    <span role="img" aria-label="Cifra oculta" className={`font-mono tabular-nums ${className}`}>
      ••••
    </span>
  );
}
