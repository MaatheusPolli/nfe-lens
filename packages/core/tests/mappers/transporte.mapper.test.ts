import { describe, expect, it } from "vitest";
import { readXml } from "../../src/parser/xml-reader";
import { mapTransporte } from "../../src/mappers/transporte.mapper";

describe("mapTransporte", () => {
  it("returns undefined when there is no <transp> node", () => {
    expect(mapTransporte(undefined)).toBeUndefined();
  });

  it("maps modalidadeFrete without a transportadora or volumes", () => {
    const parsed = readXml("<root><transp><modFrete>9</modFrete></transp></root>");
    const transp = (parsed?.["root"] as Record<string, unknown>)["transp"];
    const result = mapTransporte(transp as never);
    expect(result).toEqual({ modalidadeFrete: "9", transportador: undefined, volumes: undefined });
  });

  it("maps volumes when present", () => {
    const xml = `<root><transp><modFrete>0</modFrete>
      <vol><qVol>2</qVol><esp>Caixa</esp><marca>ACME</marca><nVol>1</nVol><pesoL>10.5</pesoL><pesoB>11.0</pesoB></vol>
    </transp></root>`;
    const parsed = readXml(xml);
    const transp = (parsed?.["root"] as Record<string, unknown>)["transp"];
    const result = mapTransporte(transp as never);
    expect(result?.volumes).toEqual([
      { quantidade: 2, especie: "Caixa", marca: "ACME", numeracao: "1", pesoLiquido: 10.5, pesoBruto: 11 },
    ]);
  });
});
