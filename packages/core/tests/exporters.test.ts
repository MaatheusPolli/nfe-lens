import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parseNfe } from "../src/parser/parse-nfe";
import { toJson } from "../src/exporters/to-json";
import { toCsv } from "../src/exporters/to-csv";

function loadFixture(name: string): string {
  return readFileSync(join(__dirname, "fixtures", name), "utf-8");
}

describe("exporters", () => {
  const result = parseNfe(loadFixture("nfe-icms00-nfeproc.xml"));
  if (!result.ok) throw new Error("fixture deveria parsear com sucesso");
  const doc = result.value;

  it("toJson produces valid, round-trippable JSON", () => {
    const json = toJson(doc);
    const parsed = JSON.parse(json);
    expect(parsed.chaveAcesso).toBe(doc.chaveAcesso);
    expect(parsed.itens).toHaveLength(1);
  });

  it("toCsv produces a header row and one row per item", () => {
    const csv = toCsv(doc);
    const linhas = csv.split("\n");
    expect(linhas[0]).toContain("numero;codigo;descricao");
    expect(linhas).toHaveLength(doc.itens.length + 1);
    expect(linhas[1]).toContain("PROD-001");
  });

  it("toCsv escapes values containing the separator", () => {
    const docComPontoEVirgula = {
      ...doc,
      itens: [{ ...doc.itens[0]!, produto: { ...doc.itens[0]!.produto, descricao: "Produto; com ponto e vírgula" } }],
    };
    const csv = toCsv(docComPontoEVirgula);
    expect(csv).toContain('"Produto; com ponto e vírgula"');
  });

  it.each(["=cmd|' /C calc'!A0", "+1+1", "-2+3", "@SUM(A1:A2)", "\t=1+1"])(
    "toCsv neutralizes formula-injection payloads from untrusted XML content (%s)",
    (payloadMalicioso) => {
      const docMalicioso = {
        ...doc,
        itens: [
          {
            ...doc.itens[0]!,
            produto: { ...doc.itens[0]!.produto, descricao: payloadMalicioso, codigo: payloadMalicioso },
          },
        ],
      };
      const csv = toCsv(docMalicioso);
      const linhaItem = csv.split("\n")[1]!;

      // Nenhuma célula pode começar com um caractere que dispare fórmula no Excel/Sheets.
      const celulas = linhaItem.split(";").map((c) => c.replace(/^"|"$/g, ""));
      for (const celula of celulas) {
        expect(celula.charAt(0)).not.toMatch(/^[=+\-@\t\r]$/);
      }
      // O conteúdo original continua presente (prefixado com aspas simples), não é apagado.
      expect(linhaItem).toContain(payloadMalicioso.trimStart());
    },
  );

  it("does not alter values that merely contain (but don't start with) formula characters", () => {
    const docSeguro = {
      ...doc,
      itens: [{ ...doc.itens[0]!, produto: { ...doc.itens[0]!.produto, descricao: "Produto A=B (não é fórmula)" } }],
    };
    const csv = toCsv(docSeguro);
    expect(csv).toContain("Produto A=B (não é fórmula)");
  });
});
