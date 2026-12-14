import { describe, expect, it } from "vitest";
import { readXml } from "../../src/parser/xml-reader";
import { mapIde } from "../../src/mappers/ide.mapper";

function ideNode(inner: string) {
  const parsed = readXml(`<root><ide>${inner}</ide></root>`);
  return (parsed?.["root"] as Record<string, unknown>)["ide"];
}

const IDE_VALIDO =
  "<cUF>35</cUF><natOp>Venda</natOp><mod>55</mod><serie>1</serie><nNF>1</nNF><dhEmi>2024-01-01T00:00:00-03:00</dhEmi><tpNF>1</tpNF><tpAmb>2</tpAmb>";

describe("mapIde", () => {
  it("returns an error when <ide> is missing", () => {
    const [ide, issues] = mapIde(undefined);
    expect(ide).toBeUndefined();
    expect(issues[0]?.code).toBe("IDE_AUSENTE");
  });

  it("maps a fully valid <ide>", () => {
    const [ide, issues] = mapIde(ideNode(IDE_VALIDO) as never);
    expect(issues).toEqual([]);
    expect(ide).toMatchObject({ numero: 1, serie: 1, modelo: "55", ambiente: "2", tipoOperacao: "1" });
  });

  it("rejects an unsupported modelo and reports IDE_MODELO_NAO_SUPORTADO", () => {
    const node = ideNode(IDE_VALIDO.replace("<mod>55</mod>", "<mod>01</mod>"));
    const [ide, issues] = mapIde(node as never);
    expect(ide).toBeUndefined();
    expect(issues.some((i) => i.code === "IDE_MODELO_NAO_SUPORTADO")).toBe(true);
  });

  it("rejects an invalid tpNF and reports IDE_TIPO_OPERACAO_INVALIDO (regression)", () => {
    const node = ideNode(IDE_VALIDO.replace("<tpNF>1</tpNF>", "<tpNF>9</tpNF>"));
    const [ide, issues] = mapIde(node as never);
    expect(ide).toBeUndefined();
    expect(issues.length).toBeGreaterThan(0);
    expect(issues.some((i) => i.code === "IDE_TIPO_OPERACAO_INVALIDO")).toBe(true);
  });

  it("rejects a missing/invalid tpAmb", () => {
    const node = ideNode(IDE_VALIDO.replace("<tpAmb>2</tpAmb>", ""));
    const [ide, issues] = mapIde(node as never);
    expect(ide).toBeUndefined();
    expect(issues.some((i) => i.code === "IDE_AMBIENTE_INVALIDO")).toBe(true);
  });

  it("rejects a missing cUF", () => {
    const node = ideNode(IDE_VALIDO.replace("<cUF>35</cUF>", ""));
    const [ide, issues] = mapIde(node as never);
    expect(ide).toBeUndefined();
    expect(issues.some((i) => i.code === "IDE_UF_AUSENTE")).toBe(true);
  });

  it("falls back to dEmi when dhEmi is absent", () => {
    const node = ideNode(IDE_VALIDO.replace("<dhEmi>2024-01-01T00:00:00-03:00</dhEmi>", "<dEmi>2024-01-01</dEmi>"));
    const [ide, issues] = mapIde(node as never);
    expect(issues).toEqual([]);
    expect(ide?.dataEmissao).toBe("2024-01-01");
  });

  it("defaults finalidade and indPres when absent", () => {
    const node = ideNode(IDE_VALIDO);
    const [ide] = mapIde(node as never);
    expect(ide?.finalidade).toBe("1");
    expect(ide?.indicadorPresenca).toBe("9");
  });

  it("defaults natOp to an empty string when absent", () => {
    const node = ideNode(IDE_VALIDO.replace("<natOp>Venda</natOp>", ""));
    const [ide] = mapIde(node as never);
    expect(ide?.natureza).toBe("");
  });
});
