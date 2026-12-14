/** Nível de severidade de um problema encontrado durante o parse. */
export type NfeIssueLevel = "error" | "warning";

/** Problema (erro ou aviso) acumulado durante o parse/mapeamento da NF-e. */
export interface NfeIssue {
  level: NfeIssueLevel;
  /** Código curto e estável, ex.: "CHAVE_ACESSO_INVALIDA". */
  code: string;
  message: string;
  /** Caminho aproximado no XML de origem, ex.: "det[2].imposto.ICMS". */
  path?: string;
}

export type NfeParseError = NfeIssue & { level: "error" };
export type NfeParseWarning = NfeIssue & { level: "warning" };

export type Result<T, E = NfeParseError> =
  | { ok: true; value: T; warnings: NfeParseWarning[] }
  | { ok: false; errors: E[]; warnings: NfeParseWarning[] };

export function ok<T>(value: T, warnings: NfeParseWarning[] = []): Result<T> {
  return { ok: true, value, warnings };
}

export function fail<E = NfeParseError>(
  errors: E[],
  warnings: NfeParseWarning[] = [],
): Result<never, E> {
  return { ok: false, errors, warnings };
}

export function issue(
  level: NfeIssueLevel,
  code: string,
  message: string,
  path?: string,
): NfeIssue {
  return path === undefined ? { level, code, message } : { level, code, message, path };
}
