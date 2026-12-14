import type { Item, Totais } from "../domain/nfe";
import { issue, type NfeIssue } from "../domain/result";
import { isIcmsNormal, isIcmsSimplesNacional } from "../domain/tributos";

const TOLERANCIA = 0.02;

function icmsValor(item: Item): number {
  const { icms } = item;
  if (isIcmsNormal(icms) || isIcmsSimplesNacional(icms)) {
    return "vICMS" in icms ? (icms.vICMS ?? 0) : 0;
  }
  return 0;
}

function divergencia(nome: string, esperado: number, calculado: number): NfeIssue | undefined {
  if (Math.abs(esperado - calculado) <= TOLERANCIA) return undefined;
  return issue(
    "warning",
    "TOTAIS_DIVERGENTES",
    `Total de ${nome} informado (${esperado.toFixed(2)}) diverge da soma dos itens (${calculado.toFixed(2)}).`,
    "total.ICMSTot",
  );
}

/** Confere a soma dos itens contra os totais informados na nota (RF06). */
export function validarTotais(itens: Item[], totais: Totais): NfeIssue[] {
  const somaProdutos = itens.reduce((acc, item) => acc + item.produto.valorProduto, 0);
  const somaIcms = itens.reduce((acc, item) => acc + icmsValor(item), 0);

  return [
    divergencia("produtos (vProd)", totais.valorProdutos, somaProdutos),
    divergencia("ICMS (vICMS)", totais.valorIcms, somaIcms),
  ].filter((i): i is NfeIssue => i !== undefined);
}
