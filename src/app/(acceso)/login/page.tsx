import { Suspense } from "react";
import { ColumnaAcceso } from "@/components/acceso/columna-acceso";
import { FormularioLogin } from "@/components/acceso/formulario-login";
import { MENSAJES } from "@/services/autenticacion";
import { entrar, entrarConGoogle } from "../acciones";

/** Lee `searchParams` (dato de petición) aislado en Suspense para no bloquear el prerender. */
async function FormularioConAviso({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const { error } = await searchParams;
  const mensajeInicial =
    error === "confirmacion" ? MENSAJES.enlaceInvalido : error === "google" ? MENSAJES.google : undefined;

  return (
    <FormularioLogin
      accion={entrar}
      accionGoogle={entrarConGoogle}
      mensajeErrorGoogle={MENSAJES.google}
      mensajeInicial={mensajeInicial}
    />
  );
}

export default function PaginaLogin({ searchParams }: PageProps<"/login">) {
  return (
    <ColumnaAcceso>
      <Suspense fallback={<FormularioLogin accion={entrar} accionGoogle={entrarConGoogle} mensajeErrorGoogle={MENSAJES.google} />}>
        <FormularioConAviso searchParams={searchParams} />
      </Suspense>
    </ColumnaAcceso>
  );
}
