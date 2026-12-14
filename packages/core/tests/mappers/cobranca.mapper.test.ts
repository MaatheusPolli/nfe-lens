import { describe, expect, it } from "vitest";
import { readXml } from "../../src/parser/xml-reader";
import { mapCobranca } from "../../src/mappers/cobranca.mapper";

describe("mapCobranca", () => {
  it("returns undefined when there is no <cobr> node", () => {
    expect(mapCobranca(undefined)).toBeUndefined();
  });

  it("returns undefined when <cobr> has neither <fat> nor <dup>", () => {
    const parsed = readXml("<root><cobr></cobr></root>");
    const cobr = (parsed?.["root"] as Record<string, unknown>)["cobr"];
    expect(mapCobranca(cobr as never)).toBeUndefined();
  });

  it("maps fatura and duplicatas", () => {
    const xml = `<root><cobr>
      <fat><nFat>123</nFat><vOrig>100.00</vOrig><vDesc>0.00</vDesc><vLiq>100.00</vLiq></fat>
      <dup><nDup>001</nDup><dVenc>2024-02-01</dVenc><vDup>50.00</vDup></dup>
      <dup><nDup>002</nDup><dVenc>2024-03-01</dVenc><vDup>50.00</vDup></dup>
    </cobr></root>`;
    const parsed = readXml(xml);
    const cobr = (parsed?.["root"] as Record<string, unknown>)["cobr"];
    const result = mapCobranca(cobr as never);
    expect(result?.numeroFatura).toBe("123");
    expect(result?.duplicatas).toHaveLength(2);
    expect(result?.duplicatas[1]).toEqual({ numero: "002", dataVencimento: "2024-03-01", valor: 50 });
  });

  it("ignores a malformed <dup> missing required fields", () => {
    const xml = `<root><cobr><dup><nDup>001</nDup></dup></cobr></root>`;
    const parsed = readXml(xml);
    const cobr = (parsed?.["root"] as Record<string, unknown>)["cobr"];
    const result = mapCobranca(cobr as never);
    expect(result?.duplicatas).toEqual([]);
  });
});
