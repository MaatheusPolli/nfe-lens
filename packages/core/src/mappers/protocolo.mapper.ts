import { text, type XmlNode } from "../parser/xml-reader";
import type { Protocolo } from "../domain/nfe";
import type { Ambiente } from "../domain/enums";

export function mapProtocolo(node: XmlNode | undefined): Protocolo | undefined {
  if (!node) return undefined;

  const numero = text(node, "nProt");
  const dataAutorizacao = text(node, "dhRecbto");
  const status = text(node, "cStat");
  const motivo = text(node, "xMotivo");
  const ambiente = text(node, "tpAmb");
  if (!numero || !dataAutorizacao || !status || !motivo) return undefined;

  return {
    numero,
    dataAutorizacao,
    status,
    motivo,
    ambiente: (ambiente as Ambiente | undefined) ?? "1",
    digestValue: text(node, "digVal"),
  };
}
