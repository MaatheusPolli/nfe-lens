import { child, text, type XmlNode } from "../parser/xml-reader";
import type { Ipi } from "../domain/tributos";
import type { CstIpi } from "../domain/enums";
import { toDecimal } from "../utils/number";

const NAO_TRIBUTADO = new Set(["01", "02", "03", "04", "05", "51", "52", "53", "54", "55"]);

/** Mapeia `<imposto><IPI>`, opcional na maioria dos itens. */
export function mapIpi(node: XmlNode | undefined): Ipi | undefined {
  if (!node) return undefined;

  const ipiTrib = child(node, "IPITrib");
  if (ipiTrib) {
    return {
      grupo: "IPITrib",
      cst: (text(ipiTrib, "CST") ?? "99") as CstIpi as "00" | "49" | "50" | "99",
      vBC: toDecimal(text(ipiTrib, "vBC")),
      pIPI: toDecimal(text(ipiTrib, "pIPI")),
      vIPI: toDecimal(text(ipiTrib, "vIPI")),
    };
  }

  type CstIpiNt = "01" | "02" | "03" | "04" | "05" | "51" | "52" | "53" | "54" | "55";
  const ipiNT = child(node, "IPINT");
  if (ipiNT) {
    const cst = (text(ipiNT, "CST") ?? "01") as CstIpi;
    return {
      grupo: "IPINT",
      cst: (NAO_TRIBUTADO.has(cst) ? cst : "01") as CstIpiNt,
    };
  }

  return undefined;
}
