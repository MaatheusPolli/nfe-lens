import { attr, child, text, type XmlNode } from "../parser/xml-reader";
import type { Item, Produto } from "../domain/nfe";
import { issue, type NfeIssue } from "../domain/result";
import { toDecimal, toInt, toText } from "../utils/number";
import { mapIcms } from "./icms.mapper";
import { mapIpi } from "./ipi.mapper";
import { mapPisCofins } from "./pis-cofins.mapper";

function mapProduto(node: XmlNode | undefined, path: string): [Produto | undefined, NfeIssue[]] {
  const issues: NfeIssue[] = [];
  if (!node) {
    issues.push(issue("error", "PRODUTO_AUSENTE", "Grupo <prod> não encontrado.", path));
    return [undefined, issues];
  }

  const codigo = text(node, "cProd");
  const descricao = text(node, "xProd");
  const ncm = text(node, "NCM");
  const cfop = text(node, "CFOP");
  const unidadeComercial = text(node, "uCom");
  const quantidadeComercial = toDecimal(text(node, "qCom"));
  const valorUnitarioComercial = toDecimal(text(node, "vUnCom"));
  const valorProduto = toDecimal(text(node, "vProd"));

  if (!codigo) issues.push(issue("error", "PRODUTO_CODIGO_AUSENTE", "Campo <cProd> ausente.", path));
  if (!descricao) issues.push(issue("error", "PRODUTO_DESCRICAO_AUSENTE", "Campo <xProd> ausente.", path));
  if (!ncm) issues.push(issue("error", "PRODUTO_NCM_AUSENTE", "Campo <NCM> ausente.", path));
  if (!cfop) issues.push(issue("error", "PRODUTO_CFOP_AUSENTE", "Campo <CFOP> ausente.", path));
  if (!unidadeComercial) issues.push(issue("error", "PRODUTO_UNIDADE_AUSENTE", "Campo <uCom> ausente.", path));
  if (quantidadeComercial === undefined)
    issues.push(issue("error", "PRODUTO_QUANTIDADE_INVALIDA", "Campo <qCom> ausente ou inválido.", path));
  if (valorUnitarioComercial === undefined)
    issues.push(issue("error", "PRODUTO_VALOR_UNITARIO_INVALIDO", "Campo <vUnCom> ausente ou inválido.", path));
  if (valorProduto === undefined)
    issues.push(issue("error", "PRODUTO_VALOR_TOTAL_INVALIDO", "Campo <vProd> ausente ou inválido.", path));

  if (
    !codigo ||
    !descricao ||
    !ncm ||
    !cfop ||
    !unidadeComercial ||
    quantidadeComercial === undefined ||
    valorUnitarioComercial === undefined ||
    valorProduto === undefined
  ) {
    return [undefined, issues];
  }

  return [
    {
      codigo,
      ean: toText(text(node, "cEAN")),
      descricao,
      ncm,
      cfop,
      unidadeComercial,
      quantidadeComercial,
      valorUnitarioComercial,
      valorProduto,
      valorDesconto: toDecimal(text(node, "vDesc")),
      valorFrete: toDecimal(text(node, "vFrete")),
      valorOutrasDespesas: toDecimal(text(node, "vOutro")),
    },
    issues,
  ];
}

export function mapItem(detNode: XmlNode, index: number): [Item | undefined, NfeIssue[]] {
  const numero = toInt(attr(detNode, "nItem")) ?? index + 1;
  const path = `det[${index}]`;
  const issues: NfeIssue[] = [];

  const [produto, produtoIssues] = mapProduto(child(detNode, "prod"), `${path}.prod`);
  issues.push(...produtoIssues);

  const impostoNode = child(detNode, "imposto");
  const [icms, icmsIssues] = mapIcms(child(impostoNode, "ICMS"), `${path}.imposto.ICMS`);
  issues.push(...icmsIssues);

  const [pis, pisIssues] = mapPisCofins(child(impostoNode, "PIS"), "PIS", `${path}.imposto.PIS`);
  issues.push(...pisIssues);

  const [cofins, cofinsIssues] = mapPisCofins(child(impostoNode, "COFINS"), "COFINS", `${path}.imposto.COFINS`);
  issues.push(...cofinsIssues);

  const ipi = mapIpi(child(impostoNode, "IPI"));

  if (!produto || !icms || !pis || !cofins) {
    return [undefined, issues];
  }

  return [
    {
      numero,
      produto,
      icms,
      ipi,
      pis,
      cofins,
      valorTotalTributos: toDecimal(text(impostoNode, "vTotTrib")),
    },
    issues,
  ];
}
