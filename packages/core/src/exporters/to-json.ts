import type { NfeDocument } from "../domain/nfe";

/** Serializa o documento para JSON legível (indentado). */
export function toJson(document: NfeDocument): string {
  return JSON.stringify(document, null, 2);
}
