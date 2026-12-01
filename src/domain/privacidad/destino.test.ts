import { describe, expect, it } from "vitest";
import { destinoPermitido, rutaActual, rutaRevelar } from "./destino";

describe("destinoPermitido", () => {
  it.each(["/cuentas", "/inversiones", "/resumen", "/metas"])("acepta %s", (ruta) => {
    expect(destinoPermitido(ruta)).toBe(ruta);
  });

  it("conserva la consulta de la pantalla", () => {
    expect(destinoPermitido("/inversiones?inversion=abc")).toBe("/inversiones?inversion=abc");
    expect(destinoPermitido("/resumen?mes=2026-10")).toBe("/resumen?mes=2026-10");
  });

  it("quita los parámetros del panel", () => {
    expect(destinoPermitido("/metas?meta=x&revelar=1&error=google")).toBe("/metas?meta=x");
    expect(destinoPermitido("/cuentas?revelar=1")).toBe("/cuentas");
  });

  it.each([
    null,
    undefined,
    "",
    "https://otro.sitio",
    "https://otro.sitio/cuentas",
    "//otro.sitio/cuentas",
    "/\\otro.sitio",
    "\\\\otro.sitio",
    "javascript:alert(1)",
    "cuentas",
    "/movimientos",
    "/cuentas/123",
    "/inversiones/../admin",
    "/estilos",
  ])("cualquier otro (%j) → /cuentas", (valor) => {
    expect(destinoPermitido(valor)).toBe("/cuentas");
  });
});

describe("rutaActual", () => {
  it("arma la ruta con sus parámetros, sin los del panel", () => {
    expect(rutaActual("/inversiones", { inversion: "abc", revelar: "1" })).toBe("/inversiones?inversion=abc");
    expect(rutaActual("/cuentas", {})).toBe("/cuentas");
    expect(rutaActual("/metas", { meta: ["a", "b"] })).toBe("/metas");
  });
});

describe("rutaRevelar", () => {
  it("abre el panel sobre la ruta", () => {
    expect(rutaRevelar("/cuentas")).toBe("/cuentas?revelar=1");
    expect(rutaRevelar("/inversiones?inversion=abc")).toBe("/inversiones?inversion=abc&revelar=1");
    expect(rutaRevelar("/metas", "google")).toBe("/metas?revelar=1&error=google");
  });

  it("una ruta no permitida abre el panel en /cuentas", () => {
    expect(rutaRevelar("https://otro.sitio")).toBe("/cuentas?revelar=1");
  });
});
