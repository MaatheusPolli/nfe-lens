import { parseNfe } from "@nfe-lens/core";
import type { ParsedNfe } from "../lib/types";

function createId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

/** Lê um arquivo XML do disco e faz o parse com `@nfe-lens/core`. Nunca lança. */
export async function parseNfeFile(file: File): Promise<ParsedNfe> {
  const xml = await file.text();
  return { id: createId(), fileName: file.name, xml, result: parseNfe(xml) };
}
