import type { NfeDocument, Result } from "@nfe-lens/core";

/** Um XML processado: nome do arquivo, conteúdo bruto e resultado do parse. */
export interface ParsedNfe {
  id: string;
  fileName: string;
  xml: string;
  result: Result<NfeDocument>;
}
