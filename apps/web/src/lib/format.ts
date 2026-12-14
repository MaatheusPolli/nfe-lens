const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatCurrency(value: number | undefined): string {
  if (value === undefined) return "—";
  return currencyFormatter.format(value);
}

export function formatNumber(value: number | undefined, fractionDigits = 2): string {
  if (value === undefined) return "—";
  return value.toLocaleString("pt-BR", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
}

/** Formata CNPJ (14 dígitos) ou CPF (11 dígitos) com máscara. */
export function formatDocumento(documento: string): string {
  const digitos = documento.replace(/\D/g, "");
  if (digitos.length === 14) {
    return digitos.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
  }
  if (digitos.length === 11) {
    return digitos.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4");
  }
  return documento;
}

/** Formata uma data ISO (`dhEmi`/`dEmi`) para `dd/mm/aaaa hh:mm` (ou só a data, se não houver hora). */
export function formatData(iso: string | undefined): string {
  if (!iso) return "—";
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return iso;

  const temHora = iso.includes("T");
  return data.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    ...(temHora ? { hour: "2-digit", minute: "2-digit" } : {}),
    timeZone: temHora ? undefined : "UTC",
  });
}
