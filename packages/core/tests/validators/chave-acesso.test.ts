import { describe, expect, it } from "vitest";
import { validarChaveAcesso } from "../../src/validators/chave-acesso";

describe("validarChaveAcesso", () => {
  it("accepts a key with a correct check digit", () => {
    expect(validarChaveAcesso("35240112345678000199550010000001231123456789")).toEqual([]);
  });

  it("rejects a key with an incorrect check digit", () => {
    const issues = validarChaveAcesso("35240112345678000199550010000001231123456780");
    expect(issues).toHaveLength(1);
    expect(issues[0]?.code).toBe("CHAVE_ACESSO_DV_INVALIDO");
  });

  it("rejects a key with the wrong length", () => {
    const issues = validarChaveAcesso("123");
    expect(issues[0]?.code).toBe("CHAVE_ACESSO_FORMATO_INVALIDO");
  });

  it("rejects a non-numeric key", () => {
    const issues = validarChaveAcesso("3524011234567800019955001000000123112345678X");
    expect(issues[0]?.code).toBe("CHAVE_ACESSO_FORMATO_INVALIDO");
  });

  it("rejects an undefined key", () => {
    const issues = validarChaveAcesso(undefined);
    expect(issues[0]?.code).toBe("CHAVE_ACESSO_AUSENTE");
  });
});
