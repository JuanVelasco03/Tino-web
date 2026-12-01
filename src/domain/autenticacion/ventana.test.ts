import { describe, expect, it } from "vitest";
import { avisoDeConsulta, esAvisoAuth, modoVentana, urlInicio, urlRegreso } from "./ventana";

describe("esAvisoAuth", () => {
  it.each([
    { modo: "entrar", resultado: "ok" },
    { modo: "entrar", resultado: "error" },
    { modo: "revelar", resultado: "ok" },
    { modo: "revelar", resultado: "error" },
  ])("acepta %j", (aviso) => {
    expect(esAvisoAuth(aviso)).toBe(true);
  });

  it.each([
    null,
    undefined,
    "ok",
    42,
    [],
    ["entrar", "ok"],
    {},
    { modo: "entrar" },
    { resultado: "ok" },
    { modo: "salir", resultado: "ok" },
    { modo: "entrar", resultado: "talvez" },
    { modo: "entrar", resultado: true },
    { modo: "entrar", resultado: "ok", token: "abc" },
    { modo: "revelar", resultado: "ok", destino: "/cuentas" },
    JSON.stringify({ modo: "entrar", resultado: "ok" }),
  ])("descarta %j", (valor) => {
    expect(esAvisoAuth(valor)).toBe(false);
  });

  it("descarta objetos que no son literales", () => {
    const aviso = Object.assign(Object.create({ extra: 1 }), { modo: "entrar", resultado: "ok" });
    expect(esAvisoAuth(aviso)).toBe(false);
  });
});

describe("modoVentana", () => {
  it("acepta los dos modos", () => {
    expect(modoVentana("entrar")).toBe("entrar");
    expect(modoVentana("revelar")).toBe("revelar");
  });

  it.each([null, undefined, "", "salir", "ENTRAR"])("descarta %j", (valor) => {
    expect(modoVentana(valor)).toBeNull();
  });
});

describe("avisoDeConsulta", () => {
  it("arma el aviso de la consulta", () => {
    expect(avisoDeConsulta("revelar", "ok")).toEqual({ modo: "revelar", resultado: "ok" });
  });

  it("con valores no válidos, null", () => {
    expect(avisoDeConsulta("revelar", undefined)).toBeNull();
    expect(avisoDeConsulta(["entrar"], "ok")).toBeNull();
  });
});

describe("urlInicio", () => {
  it("al entrar, sin destino", () => {
    expect(urlInicio("entrar")).toBe("/auth/google/iniciar?modo=entrar");
    expect(urlInicio("entrar", "/inversiones")).toBe("/auth/google/iniciar?modo=entrar");
  });

  it("al revelar, con el destino y su consulta", () => {
    expect(urlInicio("revelar", "/inversiones")).toBe("/auth/google/iniciar?modo=revelar&destino=%2Finversiones");
    expect(urlInicio("revelar", "/inversiones?inversion=abc&revelar=1")).toBe(
      "/auth/google/iniciar?modo=revelar&destino=%2Finversiones%3Finversion%3Dabc",
    );
  });

  it("un destino no permitido → /cuentas", () => {
    expect(urlInicio("revelar", "https://otro.sitio")).toBe("/auth/google/iniciar?modo=revelar&destino=%2Fcuentas");
    expect(urlInicio("revelar")).toBe("/auth/google/iniciar?modo=revelar&destino=%2Fcuentas");
  });
});

describe("urlRegreso", () => {
  it("arma /auth/listo sobre el origen de la petición", () => {
    expect(urlRegreso("https://tino.app/auth/google?code=x&ventana=1", "entrar", "ok").toString()).toBe(
      "https://tino.app/auth/listo?modo=entrar&resultado=ok",
    );
    expect(urlRegreso("http://localhost:3000", "revelar", "error").toString()).toBe(
      "http://localhost:3000/auth/listo?modo=revelar&resultado=error",
    );
  });
});
