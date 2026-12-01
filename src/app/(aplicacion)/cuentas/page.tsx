import { redirect } from "next/navigation";
import { ListaCuentas } from "@/components/cuentas/lista-cuentas";
import { PanelCuenta } from "@/components/cuentas/panel-cuenta";
import { redactarCuentas } from "@/domain/privacidad/redactar";
import { obtenerCuentas, type Cuenta } from "@/services/cuentas";
import { piezasCifras } from "../privacidad/cifras";
import { archivarCuenta, crearCuenta, editarCuenta, eliminarCuenta, guardarOrden } from "./acciones";

export const metadata = { title: "Cuentas · Tino" };

const ACCIONES = { crear: crearCuenta, editar: editarCuenta, archivar: archivarCuenta, eliminar: eliminarCuenta };

/**
 * Lo que el panel de edición necesita: sin las cifras de inversión ni el
 * saldo de una inversión, que no edita y no deben viajar al navegador.
 */
function editable(cuenta: Cuenta): Omit<Cuenta, "saldo" | "inversion"> & { saldo: bigint | null } {
  return {
    id: cuenta.id,
    nombre: cuenta.nombre,
    tipo: cuenta.tipo,
    moneda: cuenta.moneda,
    naturaleza: cuenta.naturaleza,
    detalle: cuenta.detalle,
    saldo: cuenta.tipo === "inversion" ? null : cuenta.saldo,
    saldoInicial: cuenta.saldoInicial,
    tarjeta: cuenta.tarjeta,
    archivadaEn: cuenta.archivadaEn,
  };
}

/**
 * `?cuenta=nueva` abre el panel de alta; `?cuenta=<id>`, la edición de una
 * cuenta no archivada sin salir de la lista (el lápiz de cada fila, SPEC 13).
 * Un id que no está en la lista vuelve a `/cuentas`. Las cifras de inversión,
 * el total «Activos» y el patrimonio llegan ocultos salvo con el permiso de
 * revelado (SPEC 14); `?revelar=1` abre el panel para revelarlas.
 */
export default async function PaginaCuentas({ searchParams }: PageProps<"/cuentas">) {
  const [lista, parametros] = await Promise.all([obtenerCuentas(), searchParams]);
  const { cuenta: parametro } = parametros;
  const valor = typeof parametro === "string" ? parametro : undefined;
  const cifras = await piezasCifras("/cuentas", parametros);

  // «Se paga desde» de una tarjeta nueva: efectivo y banco activas, en su orden.
  const cuentasPago = lista.activos.cuentas.filter((c) => c.tipo === "efectivo" || c.tipo === "banco");

  let panel = cifras.panel;
  if (valor === "nueva") {
    panel = <PanelCuenta key="nueva" cuenta={null} acciones={ACCIONES} cuentasPago={cuentasPago} />;
  } else if (valor !== undefined) {
    const cuenta = [...lista.activos.cuentas, ...lista.pasivos.cuentas].find((c) => c.id === valor);
    if (!cuenta) redirect("/cuentas");
    panel = <PanelCuenta key={cuenta.id} cuenta={editable(cuenta)} acciones={ACCIONES} cuentasPago={cuentasPago} />;
  }

  return (
    <>
      <ListaCuentas lista={redactarCuentas(lista, cifras.oculto)} guardarOrden={guardarOrden} control={cifras.control} />
      {panel}
    </>
  );
}
