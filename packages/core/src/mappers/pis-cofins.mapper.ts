import { child, text, type XmlNode } from "../parser/xml-reader";
import type { PisCofins } from "../domain/tributos";
import type { CstPisCofins } from "../domain/enums";
import { issue, type NfeIssue } from "../domain/result";
import { toDecimal } from "../utils/number";

const ALIQUOTA = new Set(["01", "02", "05", "51", "61", "70", "71", "72", "73", "74", "75"]);
const QUANTIDADE = new Set(["03", "53"]);
const NAO_TRIBUTADO = new Set(["04", "06", "07", "08", "09", "54", "55", "56", "60", "62", "63", "64", "65", "66", "67"]);

/** Mapeia `<imposto><PIS>` ou `<imposto><COFINS>` (um único filho: PISAliq, PISNT...) para {@link PisCofins}. */
export function mapPisCofins(
  node: XmlNode | undefined,
  tributoLabel: "PIS" | "COFINS",
  path: string,
): [PisCofins | undefined, NfeIssue[]] {
  const issues: NfeIssue[] = [];
  if (!node) {
    issues.push(issue("error", `${tributoLabel}_AUSENTE`, `Grupo <${tributoLabel}> não encontrado.`, path));
    return [undefined, issues];
  }

  const grupoKey = Object.keys(node).find((key) => key.startsWith(tributoLabel));
  const grupoNode = grupoKey ? child(node, grupoKey) : undefined;
  if (!grupoKey || !grupoNode) {
    issues.push(issue("error", `${tributoLabel}_GRUPO_DESCONHECIDO`, `Nenhum grupo ${tributoLabel}xx reconhecido.`, path));
    return [undefined, issues];
  }

  const cst = (text(grupoNode, "CST") ?? "99") as CstPisCofins;
  const vTributo = toDecimal(text(grupoNode, tributoLabel === "PIS" ? "vPIS" : "vCOFINS"));

  if (QUANTIDADE.has(cst)) {
    return [
      {
        grupo: "Quantidade",
        cst,
        qBCProd: toDecimal(text(grupoNode, "qBCProd")),
        vAliqProd: toDecimal(text(grupoNode, "vAliqProd")),
        vTributo,
      },
      issues,
    ];
  }

  if (ALIQUOTA.has(cst)) {
    return [
      {
        grupo: "Aliquota",
        cst,
        vBC: toDecimal(text(grupoNode, "vBC")),
        pAliq: toDecimal(text(grupoNode, tributoLabel === "PIS" ? "pPIS" : "pCOFINS")),
        vTributo,
      },
      issues,
    ];
  }

  if (NAO_TRIBUTADO.has(cst)) {
    return [{ grupo: "NaoTributado", cst }, issues];
  }

  return [{ grupo: "OutrasOperacoes", cst }, issues];
}
