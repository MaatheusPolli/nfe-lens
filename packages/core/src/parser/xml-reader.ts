import { XMLParser } from "fast-xml-parser";

/**
 * Elementos que devem sempre virar array, mesmo quando o XML só tem uma
 * ocorrência — evita bugs de "item único virou objeto em vez de array".
 */
const ALWAYS_ARRAY = new Set(["det", "dup", "vol", "detPag"]);

export interface XmlNode {
  [key: string]: unknown;
}

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  parseTagValue: false,
  parseAttributeValue: false,
  trimValues: true,
  isArray: (tagName) => ALWAYS_ARRAY.has(tagName),
});

/**
 * Faz o parse do XML cru para uma árvore genérica de objetos/strings.
 * Não lança: XML malformado retorna `undefined`.
 */
export function readXml(xml: string): XmlNode | undefined {
  try {
    const parsed: unknown = parser.parse(xml, true);
    return typeof parsed === "object" && parsed !== null ? (parsed as XmlNode) : undefined;
  } catch {
    return undefined;
  }
}

/** Acessa `node[key]` como `XmlNode`, ou `undefined` se ausente/tipo errado. */
export function child(node: XmlNode | undefined, key: string): XmlNode | undefined {
  const value = node?.[key];
  return typeof value === "object" && value !== null ? (value as XmlNode) : undefined;
}

/** Acessa `node[key]` como array de `XmlNode` (normaliza item único → array de 1). */
export function children(node: XmlNode | undefined, key: string): XmlNode[] {
  const value = node?.[key];
  if (value === undefined || value === null) return [];
  if (Array.isArray(value)) return value.filter((v): v is XmlNode => typeof v === "object" && v !== null);
  return typeof value === "object" ? [value as XmlNode] : [];
}

/** Acessa `node[key]` como texto (folha do XML), ou `undefined`. */
export function text(node: XmlNode | undefined, key: string): string | undefined {
  const value = node?.[key];
  if (value === undefined || value === null) return undefined;
  if (typeof value === "object") return undefined;
  return String(value);
}

/** Acessa o atributo `@_name` de um nó. */
export function attr(node: XmlNode | undefined, name: string): string | undefined {
  const value = node?.[`@_${name}`];
  return value === undefined || value === null ? undefined : String(value);
}
