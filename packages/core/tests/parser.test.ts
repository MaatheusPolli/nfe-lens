import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parseNfe } from "../src/parser/parse-nfe";

function loadFixture(name: string): string {
  return readFileSync(join(__dirname, "fixtures", name), "utf-8");
}

describe("parseNfe", () => {
  it("parses a nfeProc XML (ICMS00, IPI, PIS/COFINS por alíquota) matching the snapshot", () => {
    const result = parseNfe(loadFixture("nfe-icms00-nfeproc.xml"));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).toMatchSnapshot();
      expect(result.value.protocolo?.status).toBe("100");
    }
  });

  it("parses a NF-e with ICMS ST (CST 10) matching the snapshot", () => {
    const result = parseNfe(loadFixture("nfe-icms-st.xml"));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).toMatchSnapshot();
      const icms = result.value.itens[0]?.icms;
      expect(icms?.grupo).toBe("ICMS10");
      if (icms?.grupo === "ICMS10") {
        expect(icms.vICMSST).toBe(36);
        expect(icms.pMVAST).toBe(40);
      }
    }
  });

  it("parses a cancelled NF-e (cStat 101) matching the snapshot", () => {
    const result = parseNfe(loadFixture("nfe-cancelada.xml"));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).toMatchSnapshot();
      expect(result.value.protocolo?.status).toBe("101");
    }
  });

  it("parses a bare NFe XML (Simples Nacional, CSOSN102) matching the snapshot", () => {
    const result = parseNfe(loadFixture("nfe-simples-nacional.xml"));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).toMatchSnapshot();
      expect(result.value.protocolo).toBeUndefined();
      expect(result.value.destinatario?.tipoDocumento).toBe("CPF");
    }
  });

  it("parses a NFC-e (modelo 65) XML matching the snapshot", () => {
    const result = parseNfe(loadFixture("nfce-icms-sn.xml"));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).toMatchSnapshot();
      expect(result.value.ide.modelo).toBe("65");
    }
  });

  it("fails for malformed XML", () => {
    const result = parseNfe("<not-valid-xml");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.some((e) => e.code === "XML_INVALIDO")).toBe(true);
    }
  });

  it("fails when root structure is unrecognized", () => {
    const result = parseNfe("<algumaCoisa><foo>bar</foo></algumaCoisa>");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.some((e) => e.code === "RAIZ_NAO_RECONHECIDA")).toBe(true);
    }
  });

  it("fails when the access key has an invalid check digit", () => {
    const xmlComChaveInvalida = loadFixture("nfe-icms00-nfeproc.xml").replace(
      "NFe35240112345678000199550010000001231123456789",
      "NFe35240112345678000199550010000001231123456780",
    );
    const result = parseNfe(xmlComChaveInvalida);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.some((e) => e.code === "CHAVE_ACESSO_DV_INVALIDO")).toBe(true);
    }
  });

  it("fails (does not silently return an incomplete document) when <ide> has an invalid tpNF", () => {
    const xmlComTpNfInvalido = loadFixture("nfe-icms00-nfeproc.xml").replace("<tpNF>1</tpNF>", "<tpNF>9</tpNF>");
    const result = parseNfe(xmlComTpNfInvalido);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.some((e) => e.code === "IDE_TIPO_OPERACAO_INVALIDO")).toBe(true);
    }
  });

  it("reports a warning when totals diverge from the sum of items", () => {
    const xmlComTotalDivergente = loadFixture("nfe-icms00-nfeproc.xml").replace(
      /(<ICMSTot>[\s\S]*?<vProd>)500\.00(<\/vProd>)/,
      (_match, before: string, after: string) => `${before}999.00${after}`,
    );
    const result = parseNfe(xmlComTotalDivergente);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.warnings.some((w) => w.code === "TOTAIS_DIVERGENTES")).toBe(true);
    }
  });
});
