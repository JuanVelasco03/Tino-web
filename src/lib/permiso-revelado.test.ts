import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DURACION_REVELADO_MS, firmar, verificar } from "./permiso-revelado";

const USUARIO = "6f1c0b9e-1d2a-4c3b-9e8f-0a1b2c3d4e5f";
const OTRO = "0a0a0a0a-1b1b-4c4c-9d9d-2e2e2e2e2e2e";
const AHORA = new Date("2026-11-30T15:00:00.000Z");
const MIN = 60 * 1000;

beforeEach(() => {
  vi.stubEnv("CLAVE_REVELADO", Buffer.alloc(32, 7).toString("base64"));
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("firmar y verificar", () => {
  it("acepta un permiso recién firmado", () => {
    const vence = new Date(AHORA.getTime() + DURACION_REVELADO_MS);
    expect(verificar(firmar(USUARIO, vence), USUARIO, AHORA)).toEqual({ usuarioId: USUARIO, vence });
  });

  it("acepta un permiso a mitad de camino", () => {
    const valor = firmar(USUARIO, new Date(AHORA.getTime() + 10 * MIN));
    expect(verificar(valor, USUARIO, new Date(AHORA.getTime() + 9 * MIN))).not.toBeNull();
  });

  it("rechaza una firma alterada", () => {
    const valor = firmar(USUARIO, new Date(AHORA.getTime() + 5 * MIN));
    const [id, vence, firma] = valor.split(".");
    const otra = `${firma.slice(0, -1)}${firma.endsWith("A") ? "B" : "A"}`;
    expect(verificar(`${id}.${vence}.${otra}`, USUARIO, AHORA)).toBeNull();
    expect(verificar(`${id}.${vence}.${firma}x`, USUARIO, AHORA)).toBeNull();
  });

  it("rechaza un vencimiento editado a mano", () => {
    const [id, , firma] = firmar(USUARIO, new Date(AHORA.getTime() + 5 * MIN)).split(".");
    expect(verificar(`${id}.${AHORA.getTime() + 6 * MIN}.${firma}`, USUARIO, AHORA)).toBeNull();
  });

  it("rechaza el permiso de otro usuario", () => {
    const valor = firmar(OTRO, new Date(AHORA.getTime() + 5 * MIN));
    expect(verificar(valor, USUARIO, AHORA)).toBeNull();
  });

  it("rechaza un permiso vencido", () => {
    const vence = new Date(AHORA.getTime() - 1);
    expect(verificar(firmar(USUARIO, vence), USUARIO, AHORA)).toBeNull();
    expect(verificar(firmar(USUARIO, AHORA), USUARIO, AHORA)).toBeNull();
  });

  it("rechaza uno que vence en más de 10 minutos", () => {
    const vence = new Date(AHORA.getTime() + DURACION_REVELADO_MS + 1);
    expect(verificar(firmar(USUARIO, vence), USUARIO, AHORA)).toBeNull();
  });

  it("rechaza uno firmado con otra clave", () => {
    const valor = firmar(USUARIO, new Date(AHORA.getTime() + 5 * MIN));
    vi.stubEnv("CLAVE_REVELADO", Buffer.alloc(32, 9).toString("base64"));
    expect(verificar(valor, USUARIO, AHORA)).toBeNull();
  });

  it.each([undefined, "", "basura", "a.b", "a.b.c.d", `${USUARIO}.no-numero.firma`, `.${AHORA.getTime()}.firma`])(
    "rechaza el valor mal formado %j",
    (valor) => {
      expect(verificar(valor, USUARIO, AHORA)).toBeNull();
    },
  );
});

describe("claveRevelado", () => {
  it("sin la variable, firmar lanza el error de variable requerida", () => {
    vi.stubEnv("CLAVE_REVELADO", "");
    expect(() => firmar(USUARIO, AHORA)).toThrow(/Falta la variable de entorno CLAVE_REVELADO/);
  });

  it("una clave corta se rechaza", () => {
    vi.stubEnv("CLAVE_REVELADO", Buffer.alloc(8).toString("base64"));
    expect(() => firmar(USUARIO, AHORA)).toThrow(/32 bytes/);
  });
});
