import { child, type XmlNode } from "./xml-reader";

export interface RootNodes {
  /** Nó `infNFe`, contendo `ide`, `emit`, `dest`, `det`, `total`... */
  infNFe: XmlNode;
  /** Nó `infProt` (dentro de `protNFe`), presente apenas em `nfeProc`. */
  infProt?: XmlNode;
}

/**
 * Localiza `infNFe` (e `infProt`, se houver) a partir da raiz do XML,
 * aceitando tanto `nfeProc` (nota + protocolo de autorização) quanto `NFe` pura.
 */
export function detectRoot(parsed: XmlNode): RootNodes | undefined {
  const nfeProc = child(parsed, "nfeProc");
  if (nfeProc) {
    const infNFe = child(child(nfeProc, "NFe"), "infNFe");
    const infProt = child(child(nfeProc, "protNFe"), "infProt");
    return infNFe ? (infProt ? { infNFe, infProt } : { infNFe }) : undefined;
  }

  const nfe = child(parsed, "NFe");
  if (nfe) {
    const infNFe = child(nfe, "infNFe");
    return infNFe ? { infNFe } : undefined;
  }

  const infNFeDireto = child(parsed, "infNFe");
  return infNFeDireto ? { infNFe: infNFeDireto } : undefined;
}
