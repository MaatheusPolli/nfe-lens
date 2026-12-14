import { describe, expect, it } from "vitest";
import { readXml } from "../../src/parser/xml-reader";
import { mapPisCofins } from "../../src/mappers/pis-cofins.mapper";

function tributoNode(tag: "PIS" | "COFINS", inner: string) {
  const parsed = readXml(`<root><imposto><${tag}>${inner}</${tag}></imposto></root>`);
  const imposto = (parsed?.["root"] as Record<string, unknown>)["imposto"] as Record<string, unknown>;
  return imposto[tag];
}

describe("mapPisCofins", () => {
  it("returns an error when the node is missing", () => {
    const [result, issues] = mapPisCofins(undefined, "PIS", "det[0].imposto.PIS");
    expect(result).toBeUndefined();
    expect(issues[0]?.code).toBe("PIS_AUSENTE");
  });

  it("maps PISAliq (por alíquota)", () => {
    const node = tributoNode("PIS", "<PISAliq><CST>01</CST><vBC>100.00</vBC><pPIS>1.65</pPIS><vPIS>1.65</vPIS></PISAliq>");
    const [result, issues] = mapPisCofins(node as never, "PIS", "path");
    expect(issues).toEqual([]);
    expect(result).toEqual({ grupo: "Aliquota", cst: "01", vBC: 100, pAliq: 1.65, vTributo: 1.65 });
  });

  it("maps COFINSQtde (por quantidade)", () => {
    const node = tributoNode(
      "COFINS",
      "<COFINSQtde><CST>03</CST><qBCProd>10.0000</qBCProd><vAliqProd>0.5000</vAliqProd><vCOFINS>5.00</vCOFINS></COFINSQtde>",
    );
    const [result, issues] = mapPisCofins(node as never, "COFINS", "path");
    expect(issues).toEqual([]);
    expect(result).toEqual({ grupo: "Quantidade", cst: "03", qBCProd: 10, vAliqProd: 0.5, vTributo: 5 });
  });

  it("maps PISNT (não tributado)", () => {
    const node = tributoNode("PIS", "<PISNT><CST>07</CST></PISNT>");
    const [result, issues] = mapPisCofins(node as never, "PIS", "path");
    expect(issues).toEqual([]);
    expect(result).toEqual({ grupo: "NaoTributado", cst: "07" });
  });

  it("maps PISOutr (outras operações) as fallback for unmapped CST", () => {
    const node = tributoNode("PIS", "<PISOutr><CST>99</CST></PISOutr>");
    const [result, issues] = mapPisCofins(node as never, "PIS", "path");
    expect(issues).toEqual([]);
    expect(result).toEqual({ grupo: "OutrasOperacoes", cst: "99" });
  });

  it("returns an error when no PISxx/COFINSxx group is recognized", () => {
    const node = tributoNode("PIS", "<GrupoDesconhecido><CST>01</CST></GrupoDesconhecido>");
    const [result, issues] = mapPisCofins(node as never, "PIS", "path");
    expect(result).toBeUndefined();
    expect(issues[0]?.code).toBe("PIS_GRUPO_DESCONHECIDO");
  });
});
