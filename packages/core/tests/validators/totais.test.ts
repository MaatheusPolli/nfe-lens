import { describe, expect, it } from "vitest";
import { validarTotais } from "../../src/validators/totais";
import type { Item, Totais } from "../../src/domain/nfe";

function item(valorProduto: number, vICMS: number): Item {
  return {
    numero: 1,
    produto: {
      codigo: "P1",
      descricao: "Produto",
      ncm: "00000000",
      cfop: "5102",
      unidadeComercial: "UN",
      quantidadeComercial: 1,
      valorUnitarioComercial: valorProduto,
      valorProduto,
    },
    icms: { grupo: "ICMS00", cst: "00", origem: "0", vICMS },
    pis: { grupo: "NaoTributado", cst: "07" },
    cofins: { grupo: "NaoTributado", cst: "07" },
  };
}

function totais(overrides: Partial<Totais>): Totais {
  return {
    baseCalculoIcms: 0,
    valorIcms: 0,
    valorProdutos: 0,
    valorNotaFiscal: 0,
    ...overrides,
  };
}

describe("validarTotais", () => {
  it("returns no issues when totals match the sum of items", () => {
    const itens = [item(100, 18)];
    const issues = validarTotais(itens, totais({ valorProdutos: 100, valorIcms: 18 }));
    expect(issues).toEqual([]);
  });

  it("tolerates rounding differences up to 2 cents", () => {
    const itens = [item(100, 18)];
    const issues = validarTotais(itens, totais({ valorProdutos: 100.02, valorIcms: 18.01 }));
    expect(issues).toEqual([]);
  });

  it("warns when the product total diverges", () => {
    const itens = [item(100, 18)];
    const issues = validarTotais(itens, totais({ valorProdutos: 150, valorIcms: 18 }));
    expect(issues.some((i) => i.message.includes("produtos"))).toBe(true);
  });

  it("warns when the ICMS total diverges", () => {
    const itens = [item(100, 18)];
    const issues = validarTotais(itens, totais({ valorProdutos: 100, valorIcms: 50 }));
    expect(issues.some((i) => i.message.includes("ICMS"))).toBe(true);
  });
});
