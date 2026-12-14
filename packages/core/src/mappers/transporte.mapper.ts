import { children, child, text, type XmlNode } from "../parser/xml-reader";
import type { Transporte, Volume } from "../domain/nfe";
import type { ModalidadeFrete } from "../domain/enums";
import { toDecimal, toInt } from "../utils/number";
import { mapPessoa } from "./pessoa.mapper";

function mapVolume(node: XmlNode): Volume {
  return {
    quantidade: toInt(text(node, "qVol")),
    especie: text(node, "esp"),
    marca: text(node, "marca"),
    numeracao: text(node, "nVol"),
    pesoLiquido: toDecimal(text(node, "pesoL")),
    pesoBruto: toDecimal(text(node, "pesoB")),
  };
}

export function mapTransporte(node: XmlNode | undefined): Transporte | undefined {
  if (!node) return undefined;

  const modalidadeFrete = (text(node, "modFrete") ?? "9") as ModalidadeFrete;
  const transportadoraNode = child(node, "transporta");
  const volumes = children(node, "vol").map(mapVolume);

  return {
    modalidadeFrete,
    transportador: mapPessoa(transportadoraNode),
    volumes: volumes.length > 0 ? volumes : undefined,
  };
}
