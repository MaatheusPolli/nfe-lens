import type { NfeDocument } from "../domain/nfe";
import { isIcmsNormal, isIcmsSimplesNacional } from "../domain/tributos";

const HEADERS = [
  "numero",
  "codigo",
  "descricao",
  "ncm",
  "cfop",
  "unidade",
  "quantidade",
  "valorUnitario",
  "valorProduto",
  "cstOuCsosn",
  "valorIcms",
] as const;

/**
 * Caracteres que, no início de uma célula, fazem Excel/LibreOffice/Google Sheets
 * interpretá-la como fórmula (CSV/Formula Injection — CWE-1236). Como o conteúdo
 * vem de um XML de origem não confiável, prefixamos com `'` para neutralizar,
 * seguindo a mitigação recomendada pela OWASP.
 */
const INICIO_FORMULA = /^[=+\-@\t\r]/;

function neutralizarFormula(value: string): string {
  return INICIO_FORMULA.test(value) ? `'${value}` : value;
}

function csvEscape(value: string): string {
  const seguro = neutralizarFormula(value);
  if (/[",\n;]/.test(seguro)) {
    return `"${seguro.replace(/"/g, '""')}"`;
  }
  return seguro;
}

function icmsCodigo(icms: NfeDocument["itens"][number]["icms"]): string {
  if (isIcmsNormal(icms)) return icms.cst;
  if (isIcmsSimplesNacional(icms)) return icms.csosn;
  return "";
}

function icmsValor(icms: NfeDocument["itens"][number]["icms"]): number {
  return "vICMS" in icms ? (icms.vICMS ?? 0) : 0;
}

/** Exporta os itens da nota para CSV (separador `;`, compatível com Excel PT-BR). */
export function toCsv(document: NfeDocument): string {
  const linhas = document.itens.map((item) =>
    [
      String(item.numero),
      item.produto.codigo,
      item.produto.descricao,
      item.produto.ncm,
      item.produto.cfop,
      item.produto.unidadeComercial,
      String(item.produto.quantidadeComercial),
      String(item.produto.valorUnitarioComercial),
      String(item.produto.valorProduto),
      icmsCodigo(item.icms),
      String(icmsValor(item.icms)),
    ]
      .map(csvEscape)
      .join(";"),
  );

  return [HEADERS.join(";"), ...linhas].join("\n");
}
