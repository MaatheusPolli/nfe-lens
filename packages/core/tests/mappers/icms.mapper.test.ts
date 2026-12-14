import { describe, expect, it } from "vitest";
import { readXml } from "../../src/parser/xml-reader";
import { mapIcms } from "../../src/mappers/icms.mapper";

function icmsNodeFrom(inner: string) {
  const xml = `<root><imposto><ICMS>${inner}</ICMS></imposto></root>`;
  const parsed = readXml(xml);
  const imposto = parsed?.["root"] as Record<string, unknown> | undefined;
  const icms = (imposto?.["imposto"] as Record<string, unknown> | undefined)?.["ICMS"];
  return icms as Record<string, unknown> | undefined;
}

describe("mapIcms", () => {
  it("maps ICMS00 (tributação normal)", () => {
    const node = icmsNodeFrom(
      "<ICMS00><orig>0</orig><CST>00</CST><modBC>3</modBC><vBC>100.00</vBC><pICMS>18.00</pICMS><vICMS>18.00</vICMS></ICMS00>",
    );
    const [icms, issues] = mapIcms(node as never, "det[0].imposto.ICMS");
    expect(issues).toEqual([]);
    expect(icms).toMatchObject({ grupo: "ICMS00", cst: "00", vICMS: 18 });
  });

  it("maps ICMS10 with ICMS-ST fields", () => {
    const node = icmsNodeFrom(
      "<ICMS10><orig>0</orig><CST>10</CST><modBC>0</modBC><vBC>100.00</vBC><pICMS>18.00</pICMS><vICMS>18.00</vICMS><modBCST>4</modBCST><pMVAST>40.00</pMVAST><vBCST>140.00</vBCST><pICMSST>18.00</pICMSST><vICMSST>25.20</vICMSST></ICMS10>",
    );
    const [icms, issues] = mapIcms(node as never, "det[0].imposto.ICMS");
    expect(issues).toEqual([]);
    expect(icms).toMatchObject({ grupo: "ICMS10", vICMSST: 25.2 });
  });

  it("maps ICMSSN102 (Simples Nacional, isento/sem permissão de crédito)", () => {
    const node = icmsNodeFrom("<ICMSSN102><orig>0</orig><CSOSN>102</CSOSN></ICMSSN102>");
    const [icms, issues] = mapIcms(node as never, "det[0].imposto.ICMS");
    expect(issues).toEqual([]);
    expect(icms).toEqual({ grupo: "ICMSSN102", csosn: "102", origem: "0" });
  });

  it("maps ICMSSN101 with crédito de ICMS", () => {
    const node = icmsNodeFrom(
      "<ICMSSN101><orig>0</orig><CSOSN>101</CSOSN><pCredSN>2.5</pCredSN><vCredICMSSN>2.50</vCredICMSSN></ICMSSN101>",
    );
    const [icms, issues] = mapIcms(node as never, "det[0].imposto.ICMS");
    expect(issues).toEqual([]);
    expect(icms).toMatchObject({ grupo: "ICMSSN101", pCredSN: 2.5, vCredICMSSN: 2.5 });
  });

  it("maps ICMS20 (redução de base de cálculo)", () => {
    const node = icmsNodeFrom(
      "<ICMS20><orig>0</orig><CST>20</CST><modBC>0</modBC><pRedBC>20.00</pRedBC><vBC>80.00</vBC><pICMS>18.00</pICMS><vICMS>14.40</vICMS></ICMS20>",
    );
    const [icms] = mapIcms(node as never, "path");
    expect(icms).toMatchObject({ grupo: "ICMS20", pRedBC: 20, vICMS: 14.4 });
  });

  it("maps ICMS30 (isenta/não tributada com ST)", () => {
    const node = icmsNodeFrom(
      "<ICMS30><orig>0</orig><CST>30</CST><modBCST>4</modBCST><vBCST>100.00</vBCST><pICMSST>18.00</pICMSST><vICMSST>18.00</vICMSST></ICMS30>",
    );
    const [icms] = mapIcms(node as never, "path");
    expect(icms).toMatchObject({ grupo: "ICMS30", vICMSST: 18 });
  });

  it("maps ICMS40 (isenta/não tributada/suspensão)", () => {
    const node = icmsNodeFrom("<ICMS40><orig>0</orig><CST>40</CST></ICMS40>");
    const [icms] = mapIcms(node as never, "path");
    expect(icms).toEqual({ grupo: "ICMS40", cst: "40", origem: "0" });
  });

  it("maps ICMS51 (diferimento)", () => {
    const node = icmsNodeFrom(
      "<ICMS51><orig>0</orig><CST>51</CST><modBC>0</modBC><vBC>100.00</vBC><pICMS>18.00</pICMS><vICMS>18.00</vICMS><pDif>50.00</pDif><vICMSDif>9.00</vICMSDif></ICMS51>",
    );
    const [icms] = mapIcms(node as never, "path");
    expect(icms).toMatchObject({ grupo: "ICMS51", pDif: 50, vICMSDif: 9 });
  });

  it("maps ICMS60 (cobrado por ST em operação anterior)", () => {
    const node = icmsNodeFrom(
      "<ICMS60><orig>0</orig><CST>60</CST><vBCSTRet>100.00</vBCSTRet><vICMSSTRet>18.00</vICMSSTRet></ICMS60>",
    );
    const [icms] = mapIcms(node as never, "path");
    expect(icms).toMatchObject({ grupo: "ICMS60", vICMSSTRet: 18 });
  });

  it("maps ICMS70 (redução de BC com ST)", () => {
    const node = icmsNodeFrom(
      "<ICMS70><orig>0</orig><CST>70</CST><modBC>0</modBC><pRedBC>10.00</pRedBC><vBC>90.00</vBC><pICMS>18.00</pICMS><vICMS>16.20</vICMS><modBCST>4</modBCST><vBCST>120.00</vBCST><pICMSST>18.00</pICMSST><vICMSST>21.60</vICMSST></ICMS70>",
    );
    const [icms] = mapIcms(node as never, "path");
    expect(icms).toMatchObject({ grupo: "ICMS70", vICMSST: 21.6 });
  });

  it("maps ICMS90 (outras)", () => {
    const node = icmsNodeFrom(
      "<ICMS90><orig>0</orig><CST>90</CST><modBC>0</modBC><vBC>100.00</vBC><pICMS>18.00</pICMS><vICMS>18.00</vICMS></ICMS90>",
    );
    const [icms] = mapIcms(node as never, "path");
    expect(icms).toMatchObject({ grupo: "ICMS90", vICMS: 18 });
  });

  it("maps ICMSSN201 (SN com ST e crédito)", () => {
    const node = icmsNodeFrom(
      "<ICMSSN201><orig>0</orig><CSOSN>201</CSOSN><modBCST>4</modBCST><vBCST>100.00</vBCST><pICMSST>18.00</pICMSST><vICMSST>18.00</vICMSST><pCredSN>2.50</pCredSN><vCredICMSSN>2.50</vCredICMSSN></ICMSSN201>",
    );
    const [icms] = mapIcms(node as never, "path");
    expect(icms).toMatchObject({ grupo: "ICMSSN201", vICMSST: 18, vCredICMSSN: 2.5 });
  });

  it("maps ICMSSN202 (SN com ST, sem crédito)", () => {
    const node = icmsNodeFrom(
      "<ICMSSN202><orig>0</orig><CSOSN>202</CSOSN><modBCST>4</modBCST><vBCST>100.00</vBCST><pICMSST>18.00</pICMSST><vICMSST>18.00</vICMSST></ICMSSN202>",
    );
    const [icms] = mapIcms(node as never, "path");
    expect(icms).toMatchObject({ grupo: "ICMSSN202", vICMSST: 18 });
  });

  it("maps ICMSSN500 (ICMS cobrado anteriormente por ST)", () => {
    const node = icmsNodeFrom(
      "<ICMSSN500><orig>0</orig><CSOSN>500</CSOSN><vBCSTRet>100.00</vBCSTRet><vICMSSTRet>18.00</vICMSSTRet></ICMSSN500>",
    );
    const [icms] = mapIcms(node as never, "path");
    expect(icms).toMatchObject({ grupo: "ICMSSN500", vICMSSTRet: 18 });
  });

  it("maps ICMSSN900 (outras SN)", () => {
    const node = icmsNodeFrom(
      "<ICMSSN900><orig>0</orig><modBC>0</modBC><vBC>100.00</vBC><pICMS>18.00</pICMS><vICMS>18.00</vICMS></ICMSSN900>",
    );
    const [icms] = mapIcms(node as never, "path");
    expect(icms).toMatchObject({ grupo: "ICMSSN900", vICMS: 18 });
  });

  it("returns an error for a missing ICMS group", () => {
    const [icms, issues] = mapIcms(undefined, "det[0].imposto.ICMS");
    expect(icms).toBeUndefined();
    expect(issues[0]?.code).toBe("ICMS_AUSENTE");
  });

  it("returns an error for an unrecognized group", () => {
    const node = icmsNodeFrom("<ICMSOutroGrupo><orig>0</orig></ICMSOutroGrupo>");
    const [icms, issues] = mapIcms(node as never, "det[0].imposto.ICMS");
    expect(icms).toBeUndefined();
    expect(issues[0]?.code).toBe("ICMS_GRUPO_NAO_SUPORTADO");
  });
});
