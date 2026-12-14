import { children, child, text, type XmlNode } from "../parser/xml-reader";
import type { Cobranca, Duplicata } from "../domain/nfe";
import { toDecimal } from "../utils/number";

function mapDuplicata(node: XmlNode): Duplicata | undefined {
  const numero = text(node, "nDup");
  const dataVencimento = text(node, "dVenc");
  const valor = toDecimal(text(node, "vDup"));
  if (!numero || !dataVencimento || valor === undefined) return undefined;
  return { numero, dataVencimento, valor };
}

export function mapCobranca(node: XmlNode | undefined): Cobranca | undefined {
  if (!node) return undefined;

  const fatNode = child(node, "fat");
  const dupNodes = children(node, "dup");
  const duplicatas = dupNodes.map(mapDuplicata).filter((d): d is Duplicata => d !== undefined);

  if (!fatNode && dupNodes.length === 0) return undefined;

  return {
    numeroFatura: text(fatNode, "nFat"),
    valorOriginal: toDecimal(text(fatNode, "vOrig")),
    valorDesconto: toDecimal(text(fatNode, "vDesc")),
    valorLiquido: toDecimal(text(fatNode, "vLiq")),
    duplicatas,
  };
}
