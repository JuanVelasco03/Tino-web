import type { ReactNode } from "react";
import { ControlCifras } from "@/components/privacidad/control-cifras";
import { PanelRevelar, type AccionesRevelar } from "@/components/privacidad/panel-revelar";
import { rutaActual, type RutaPrivada } from "@/domain/privacidad/destino";
import { estadoCifras, metodosRevelar, type EstadoCifras } from "@/services/privacidad";
import { ocultarCifras, revelarConContrasena, revelarConGoogle } from "./acciones";

const ACCIONES_REVELAR: AccionesRevelar = { contrasena: revelarConContrasena, google: revelarConGoogle };

type Parametros = Record<string, string | string[] | undefined>;

export type PiezasCifras = {
  estado: EstadoCifras;
  /** Las cifras de inversiones y patrimonio se redactan antes de llegar a los componentes. */
  oculto: boolean;
  /** `ControlCifras` para la cabecera. */
  control: ReactNode;
  /** `PanelRevelar` con `?revelar=1` y las cifras ocultas; si no, `null`. */
  panel: ReactNode;
};

/**
 * Lo que cada pantalla con cifras ocultas necesita (SPEC 14): el estado del
 * permiso, el control de la cabecera y, si se pidió, el panel para revelar.
 */
export async function piezasCifras(ruta: RutaPrivada, parametros: Parametros): Promise<PiezasCifras> {
  const estado = await estadoCifras();
  const destino = rutaActual(ruta, parametros);
  const pidePanel = parametros.revelar === "1" && !estado.revelado;
  const metodos = pidePanel ? await metodosRevelar() : null;

  return {
    estado,
    oculto: !estado.revelado,
    control: <ControlCifras estado={estado} ruta={destino} ocultar={ocultarCifras} />,
    panel: metodos ? (
      <PanelRevelar ruta={destino} metodos={metodos} acciones={ACCIONES_REVELAR} errorGoogle={parametros.error === "google"} />
    ) : null,
  };
}
