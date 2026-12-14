import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parseNfe } from "../src/parser/parse-nfe";

function loadFixture(name: string): string {
  return readFileSync(join(__dirname, "fixtures", name), "utf-8");
}

describe("performance", () => {
  it("parses a 500-item note in under 200ms", () => {
    const base = loadFixture("nfe-icms00-nfeproc.xml");
    const detMatch = /<det nItem="1">[\s\S]*?<\/det>/.exec(base);
    if (!detMatch) throw new Error("fixture sem <det> para replicar");

    const detXml = detMatch[0];
    const muitosItens = Array.from({ length: 500 }, (_, i) =>
      detXml.replace('nItem="1"', `nItem="${i + 1}"`),
    ).join("\n");
    const xmlGrande = base.replace(detXml, muitosItens);

    // Aquece o JIT antes de medir; a primeira execução mede a otimização da V8.
    let result = parseNfe(xmlGrande);
    parseNfe(xmlGrande);

    // Cobertura mede também o coletor da V8, não o parser em produção.
    let melhorDuracao = Infinity;
    for (let i = 0; i < 5; i++) {
      const inicio = performance.now();
      result = parseNfe(xmlGrande);
      melhorDuracao = Math.min(melhorDuracao, performance.now() - inicio);
    }

    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.itens).toHaveLength(500);
    expect(melhorDuracao).toBeLessThan(200);
  });
});
