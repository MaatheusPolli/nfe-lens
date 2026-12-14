import { isIcmsNormal, isIcmsSimplesNacional, type Icms, type Item, type PisCofins } from "@nfe-lens/core";
import { formatCurrency, formatNumber } from "../lib/format";

export interface TaxesTableProps {
  itens: Item[];
}

function icmsCodigo(icms: Icms): string {
  if (isIcmsNormal(icms)) return `CST ${icms.cst}`;
  if (isIcmsSimplesNacional(icms)) return `CSOSN ${icms.csosn}`;
  return "—";
}

function icmsBaseEValor(icms: Icms): { base: number | undefined; valor: number | undefined } {
  const base = "vBC" in icms ? icms.vBC : undefined;
  const valor = "vICMS" in icms ? icms.vICMS : undefined;
  return { base, valor };
}

function pisCofinsResumo(tributo: PisCofins): string {
  switch (tributo.grupo) {
    case "Aliquota":
      return `CST ${tributo.cst} · ${formatNumber(tributo.pAliq)}% · ${formatCurrency(tributo.vTributo)}`;
    case "Quantidade":
      return `CST ${tributo.cst} · ${formatCurrency(tributo.vTributo)}`;
    default:
      return `CST ${tributo.cst}`;
  }
}

export function TaxesTable({ itens }: TaxesTableProps) {
  return (
    <div className="overflow-x-auto rounded-md border border-slate-200">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50">
          <tr>
            {["#", "Produto", "ICMS", "Base ICMS", "Vlr. ICMS", "IPI", "PIS", "COFINS"].map((h) => (
              <th
                key={h}
                className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {itens.map((item) => {
            const { base, valor } = icmsBaseEValor(item.icms);
            return (
              <tr key={item.numero} className="hover:bg-slate-50">
                <td className="whitespace-nowrap px-3 py-2 text-slate-700">{item.numero}</td>
                <td className="max-w-xs truncate px-3 py-2 text-slate-700" title={item.produto.descricao}>
                  {item.produto.descricao}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-slate-700">{icmsCodigo(item.icms)}</td>
                <td className="whitespace-nowrap px-3 py-2 text-slate-700">{formatCurrency(base)}</td>
                <td className="whitespace-nowrap px-3 py-2 text-slate-700">{formatCurrency(valor)}</td>
                <td className="whitespace-nowrap px-3 py-2 text-slate-700">
                  {item.ipi ? `${formatCurrency("vIPI" in item.ipi ? item.ipi.vIPI : undefined)}` : "—"}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-slate-700">{pisCofinsResumo(item.pis)}</td>
                <td className="whitespace-nowrap px-3 py-2 text-slate-700">{pisCofinsResumo(item.cofins)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
