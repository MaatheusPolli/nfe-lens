import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import type { NfeDocument } from "@nfe-lens/core";
import { ExportMenu } from "./ExportMenu";

const documento: NfeDocument = {
  chaveAcesso: "35240112345678000199550010000001231123456789",
  versao: "4.00",
  ide: {
    numero: 123,
    serie: 1,
    dataEmissao: "2024-01-15T10:30:00-03:00",
    natureza: "Venda",
    modelo: "55",
    tipoOperacao: "1",
    ambiente: "2",
    finalidade: "1",
    indicadorPresenca: "1",
    codigoUf: "35",
  },
  emitente: {
    documento: "12345678000199",
    tipoDocumento: "CNPJ",
    nome: "Fictícia Comércio Ltda",
  },
  itens: [
    {
      numero: 1,
      produto: {
        codigo: "PROD-001",
        descricao: "Produto de teste A",
        ncm: "84713012",
        cfop: "5102",
        unidadeComercial: "UN",
        quantidadeComercial: 10,
        valorUnitarioComercial: 50,
        valorProduto: 500,
      },
      icms: { grupo: "ICMS00", cst: "00", origem: "0", vICMS: 90 },
      pis: { grupo: "Aliquota", cst: "01", vTributo: 8.25 },
      cofins: { grupo: "Aliquota", cst: "01", vTributo: 38 },
    },
  ],
  totais: {
    baseCalculoIcms: 500,
    valorIcms: 90,
    valorProdutos: 500,
    valorNotaFiscal: 525,
  },
  pagamentos: [],
  avisos: [],
};

describe("ExportMenu", () => {
  it("generates a CSV with the correct header row when exporting items", async () => {
    if (!URL.createObjectURL) URL.createObjectURL = () => "";
    if (!URL.revokeObjectURL) URL.revokeObjectURL = () => {};

    let blobCapturado: Blob | undefined;
    vi.spyOn(URL, "createObjectURL").mockImplementation((blob) => {
      blobCapturado = blob as Blob;
      return "blob:mock-url";
    });
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    // jsdom não sabe "navegar" para uma blob: URL; o app só usa o clique para disparar o download.
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

    render(<ExportMenu documento={documento} />);
    fireEvent.click(screen.getByRole("button", { name: /exportar csv/i }));

    expect(blobCapturado).toBeDefined();
    const conteudo = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsText(blobCapturado!);
    });
    const primeiraLinha = conteudo.split("\n")[0];

    expect(primeiraLinha).toBe("numero;codigo;descricao;ncm;cfop;unidade;quantidade;valorUnitario;valorProduto;cstOuCsosn;valorIcms");
    expect(conteudo).toContain("PROD-001");
  });
});
