import { issue, type NfeIssue } from "../domain/result";

/** Calcula o dígito verificador (módulo 11, pesos 2-9 cíclicos) dos 43 primeiros dígitos. */
function calcularDv(chave43: string): number {
  let soma = 0;
  let peso = 2;
  for (let i = chave43.length - 1; i >= 0; i--) {
    soma += Number(chave43[i]) * peso;
    peso = peso === 9 ? 2 : peso + 1;
  }
  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

/**
 * Valida a chave de acesso de 44 dígitos: formato numérico e dígito verificador.
 * Retorna a lista de problemas encontrados (vazia se a chave for válida).
 */
export function validarChaveAcesso(chave: string | undefined): NfeIssue[] {
  if (!chave) {
    return [issue("error", "CHAVE_ACESSO_AUSENTE", "Chave de acesso não encontrada.")];
  }

  if (!/^\d{44}$/.test(chave)) {
    return [
      issue(
        "error",
        "CHAVE_ACESSO_FORMATO_INVALIDO",
        `Chave de acesso deve ter 44 dígitos numéricos, encontrado "${chave.length}" caracteres.`,
      ),
    ];
  }

  const dvInformado = Number(chave[43]);
  const dvCalculado = calcularDv(chave.slice(0, 43));
  if (dvInformado !== dvCalculado) {
    return [
      issue(
        "error",
        "CHAVE_ACESSO_DV_INVALIDO",
        `Dígito verificador inválido: informado ${dvInformado}, esperado ${dvCalculado}.`,
      ),
    ];
  }

  return [];
}
