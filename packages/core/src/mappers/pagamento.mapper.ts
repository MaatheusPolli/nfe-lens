import { child, children, text, type XmlNode } from "../parser/xml-reader";
import type { Pagamento } from "../domain/nfe";
import type { IndicadorPagamento, MeioPagamento } from "../domain/enums";
import { toDecimal, toText } from "../utils/number";

function mapDetPag(node: XmlNode): Pagamento | undefined {
  const meio = text(node, "tPag");
  const valor = toDecimal(text(node, "vPag"));
  if (!meio || valor === undefined) return undefined;

  const cardNode = child(node, "card");
  return {
    meio: meio as MeioPagamento,
    indicador: toText(text(node, "indPag")) as IndicadorPagamento | undefined,
    valor,
    cartao: cardNode
      ? { bandeira: text(cardNode, "tBand"), autorizacao: text(cardNode, "cAut") }
      : undefined,
  };
}

/** Mapeia `<pag><detPag>` (NF-e ≥ 4.0). */
export function mapPagamentos(pagNode: XmlNode | undefined): Pagamento[] {
  if (!pagNode) return [];
  return children(pagNode, "detPag")
    .map(mapDetPag)
    .filter((p): p is Pagamento => p !== undefined);
}
