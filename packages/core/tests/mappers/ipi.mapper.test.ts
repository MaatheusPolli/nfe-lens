import { describe, expect, it } from "vitest";
import { readXml } from "../../src/parser/xml-reader";
import { mapIpi } from "../../src/mappers/ipi.mapper";

function ipiNode(inner: string) {
  const parsed = readXml(`<root><imposto>${inner}</imposto></root>`);
  const imposto = (parsed?.["root"] as Record<string, unknown>)["imposto"] as Record<string, unknown>;
  return imposto["IPI"];
}

describe("mapIpi", () => {
  it("returns undefined when there is no <IPI> node", () => {
    expect(mapIpi(undefined)).toBeUndefined();
  });

  it("maps IPITrib", () => {
    const node = ipiNode(
      "<IPI><IPITrib><CST>50</CST><vBC>100.00</vBC><pIPI>5.00</pIPI><vIPI>5.00</vIPI></IPITrib></IPI>",
    );
    const ipi = mapIpi(node as never);
    expect(ipi).toEqual({ grupo: "IPITrib", cst: "50", vBC: 100, pIPI: 5, vIPI: 5 });
  });

  it("maps IPINT", () => {
    const node = ipiNode("<IPI><IPINT><CST>02</CST></IPINT></IPI>");
    const ipi = mapIpi(node as never);
    expect(ipi).toEqual({ grupo: "IPINT", cst: "02" });
  });

  it("falls back to CST 01 for an unrecognized IPINT CST", () => {
    const node = ipiNode("<IPI><IPINT><CST>77</CST></IPINT></IPI>");
    const ipi = mapIpi(node as never);
    expect(ipi).toEqual({ grupo: "IPINT", cst: "01" });
  });

  it("returns undefined when neither IPITrib nor IPINT is present", () => {
    const node = ipiNode("<IPI></IPI>");
    expect(mapIpi(node as never)).toBeUndefined();
  });
});
