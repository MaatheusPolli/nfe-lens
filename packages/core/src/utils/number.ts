/**
 * Converte um valor vindo do XML (string, número ou undefined) para número,
 * tratando vírgula decimal, string vazia e ausência de valor.
 * Nunca lança: retorna `undefined` quando o valor não é um número válido.
 */
export function toDecimal(value: unknown): number | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value === "number") return Number.isFinite(value) ? value : undefined;

  const raw = String(value).trim();
  if (raw === "") return undefined;

  const normalized = raw.includes(",") && !raw.includes(".") ? raw.replace(",", ".") : raw;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : undefined;
}

/** Como {@link toDecimal}, mas retorna `fallback` quando o valor é inválido. */
export function toDecimalOr(value: unknown, fallback: number): number {
  return toDecimal(value) ?? fallback;
}

/** Converte para string "limpa" (trim), retornando `undefined` para vazio/ausente. */
export function toText(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined;
  const raw = String(value).trim();
  return raw === "" ? undefined : raw;
}

/** Converte para inteiro seguro; retorna `undefined` quando inválido. */
export function toInt(value: unknown): number | undefined {
  const decimal = toDecimal(value);
  return decimal === undefined ? undefined : Math.trunc(decimal);
}
