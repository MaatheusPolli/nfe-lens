import { child, text, type XmlNode } from "../parser/xml-reader";
import type { Totais } from "../domain/nfe";
import { issue, type NfeIssue } from "../domain/result";
import { toDecimal } from "../utils/number";

export function mapTotais(totalNode: XmlNode | undefined): [Totais | undefined, NfeIssue[]] {
  const issues: NfeIssue[] = [];
  const icmsTot = child(totalNode, "ICMSTot");
  if (!icmsTot) {
    issues.push(issue("error", "TOTAIS_AUSENTE", "Grupo <total><ICMSTot> não encontrado."));
    return [undefined, issues];
  }

  const baseCalculoIcms = toDecimal(text(icmsTot, "vBC"));
  const valorIcms = toDecimal(text(icmsTot, "vICMS"));
  const valorProdutos = toDecimal(text(icmsTot, "vProd"));
  const valorNotaFiscal = toDecimal(text(icmsTot, "vNF"));

  if (baseCalculoIcms === undefined) issues.push(issue("error", "TOTAIS_VBC_INVALIDO", "Campo <vBC> ausente/inválido."));
  if (valorIcms === undefined) issues.push(issue("error", "TOTAIS_VICMS_INVALIDO", "Campo <vICMS> ausente/inválido."));
  if (valorProdutos === undefined) issues.push(issue("error", "TOTAIS_VPROD_INVALIDO", "Campo <vProd> ausente/inválido."));
  if (valorNotaFiscal === undefined) issues.push(issue("error", "TOTAIS_VNF_INVALIDO", "Campo <vNF> ausente/inválido."));

  if (
    baseCalculoIcms === undefined ||
    valorIcms === undefined ||
    valorProdutos === undefined ||
    valorNotaFiscal === undefined
  ) {
    return [undefined, issues];
  }

  return [
    {
      baseCalculoIcms,
      valorIcms,
      valorIcmsDesonerado: toDecimal(text(icmsTot, "vICMSDeson")),
      baseCalculoIcmsSt: toDecimal(text(icmsTot, "vBCST")),
      valorIcmsSt: toDecimal(text(icmsTot, "vST")),
      valorProdutos,
      valorFrete: toDecimal(text(icmsTot, "vFrete")),
      valorSeguro: toDecimal(text(icmsTot, "vSeg")),
      valorDesconto: toDecimal(text(icmsTot, "vDesc")),
      valorImpostoImportacao: toDecimal(text(icmsTot, "vII")),
      valorIpi: toDecimal(text(icmsTot, "vIPI")),
      valorPis: toDecimal(text(icmsTot, "vPIS")),
      valorCofins: toDecimal(text(icmsTot, "vCOFINS")),
      valorOutrasDespesas: toDecimal(text(icmsTot, "vOutro")),
      valorNotaFiscal,
      valorTotalTributos: toDecimal(text(icmsTot, "vTotTrib")),
    },
    issues,
  ];
}
