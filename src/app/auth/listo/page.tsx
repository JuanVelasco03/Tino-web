import { Suspense } from "react";
import { AvisoVentana } from "@/components/acceso/aviso-ventana";
import { ColumnaAcceso } from "@/components/acceso/columna-acceso";
import { avisoDeConsulta } from "@/domain/autenticacion/ventana";

/** Lee `searchParams` (dato de petición) aislado en Suspense para no bloquear el prerender. */
async function Aviso({ searchParams }: Pick<PageProps<"/auth/listo">, "searchParams">) {
  const { modo, resultado } = await searchParams;
  return <AvisoVentana aviso={avisoDeConsulta(modo, resultado)} />;
}

/**
 * Fin del acceso con Google en la ventana emergente (SPEC 15):
 * `?modo=entrar|revelar&resultado=ok|error`. Avisa a la pestaña de Tino y se
 * cierra; si el navegador no la deja cerrar, dice que ya se puede cerrar.
 */
export default function PaginaListo({ searchParams }: PageProps<"/auth/listo">) {
  return (
    <ColumnaAcceso>
      <Suspense>
        <Aviso searchParams={searchParams} />
      </Suspense>
    </ColumnaAcceso>
  );
}
