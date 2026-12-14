import type { Cobranca, Pagamento } from "@nfe-lens/core";
import { formatCurrency, formatData } from "../lib/format";

export interface BillingPanelProps {
  cobranca: Cobranca | undefined;
  pagamentos: Pagamento[];
}

const MEIOS_PAGAMENTO: Record<string, string> = {
  "01": "Dinheiro",
  "02": "Cheque",
  "03": "Cartão de Crédito",
  "04": "Cartão de Débito",
  "05": "Crédito Loja",
  "10": "Vale Alimentação",
  "11": "Vale Refeição",
  "12": "Vale Presente",
  "13": "Vale Combustível",
  "15": "Boleto Bancário",
  "17": "PIX",
  "90": "Sem pagamento",
  "99": "Outros",
};

export function BillingPanel({ cobranca, pagamentos }: BillingPanelProps) {
  return (
    <div className="space-y-6">
      <section>
        <h4 className="mb-2 text-sm font-semibold text-slate-700">Pagamentos</h4>
        {pagamentos.length === 0 ? (
          <p className="text-sm text-slate-500">Nenhum pagamento informado.</p>
        ) : (
          <ul className="space-y-1 text-sm text-slate-900">
            {pagamentos.map((pagamento, index) => (
              <li key={index}>
                {MEIOS_PAGAMENTO[pagamento.meio] ?? `Meio ${pagamento.meio}`} — {formatCurrency(pagamento.valor)}
                {pagamento.cartao?.bandeira ? ` (${pagamento.cartao.bandeira})` : ""}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h4 className="mb-2 text-sm font-semibold text-slate-700">Fatura e duplicatas</h4>
        {!cobranca ? (
          <p className="text-sm text-slate-500">Nota sem informações de cobrança.</p>
        ) : (
          <div className="space-y-3">
            {cobranca.numeroFatura && (
              <p className="text-sm text-slate-900">
                Fatura {cobranca.numeroFatura} — Original: {formatCurrency(cobranca.valorOriginal)} · Líquido:{" "}
                {formatCurrency(cobranca.valorLiquido)}
              </p>
            )}
            {cobranca.duplicatas.length > 0 && (
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    {["Número", "Vencimento", "Valor"].map((h) => (
                      <th key={h} className="px-3 py-2 text-left text-xs font-semibold uppercase text-slate-600">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {cobranca.duplicatas.map((duplicata) => (
                    <tr key={duplicata.numero}>
                      <td className="px-3 py-2 text-slate-700">{duplicata.numero}</td>
                      <td className="px-3 py-2 text-slate-700">{formatData(duplicata.dataVencimento)}</td>
                      <td className="px-3 py-2 text-slate-700">{formatCurrency(duplicata.valor)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
