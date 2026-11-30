"use client";

import { useFormStatus } from "react-dom";
import { Boton } from "@/components/boton";

function Contenido() {
  const { pending } = useFormStatus();
  return (
    <Boton
      type="submit"
      variante="secundario"
      disabled={pending}
      className="h-[52px]! w-full justify-center gap-3 font-semibold"
    >
      <span
        aria-hidden="true"
        className="flex size-5 items-center justify-center rounded-full border border-current text-[12px] font-bold"
      >
        G
      </span>
      {pending ? "Abriendo Google…" : "Continuar con Google"}
    </Boton>
  );
}

/** Inicia el flujo OAuth en el servidor (el verificador PKCE queda en cookies). */
export function BotonGoogle({ accion }: { accion: () => Promise<void> }) {
  return (
    <form action={accion}>
      <Contenido />
    </form>
  );
}
