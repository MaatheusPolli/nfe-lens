import type { Transporte } from "@nfe-lens/core";
import { formatNumber } from "../lib/format";

export interface TransportPanelProps {
  transporte: Transporte | undefined;
}

const MODALIDADES: Record<string, string> = {
  "0": "Por conta do emitente (CIF)",
  "1": "Por conta do destinatário (FOB)",
  "2": "Por conta de terceiros",
  "3": "Transporte próprio, por conta do remetente",
  "4": "Transporte próprio, por conta do destinatário",
  "9": "Sem frete",
};

export function TransportPanel({ transporte }: TransportPanelProps) {
  if (!transporte) {
    return <p className="text-sm text-slate-500">Nota sem informações de transporte.</p>;
  }

  return (
    <div className="space-y-4">
      <div>
        <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Modalidade do frete</dt>
        <dd className="mt-0.5 text-sm text-slate-900">
          {MODALIDADES[transporte.modalidadeFrete] ?? transporte.modalidadeFrete}
        </dd>
      </div>

      {transporte.transportador && (
        <div>
          <h4 className="mb-1 text-sm font-semibold text-slate-700">Transportadora</h4>
          <p className="text-sm text-slate-900">{transporte.transportador.nome}</p>
        </div>
      )}

      {transporte.volumes && transporte.volumes.length > 0 && (
        <div>
          <h4 className="mb-1 text-sm font-semibold text-slate-700">Volumes</h4>
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50">
              <tr>
                {["Qtd.", "Espécie", "Marca", "Numeração", "Peso Líq.", "Peso Bruto"].map((h) => (
                  <th key={h} className="px-3 py-2 text-left text-xs font-semibold uppercase text-slate-600">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {transporte.volumes.map((volume, index) => (
                <tr key={index}>
                  <td className="px-3 py-2 text-slate-700">{volume.quantidade ?? "—"}</td>
                  <td className="px-3 py-2 text-slate-700">{volume.especie ?? "—"}</td>
                  <td className="px-3 py-2 text-slate-700">{volume.marca ?? "—"}</td>
                  <td className="px-3 py-2 text-slate-700">{volume.numeracao ?? "—"}</td>
                  <td className="px-3 py-2 text-slate-700">{formatNumber(volume.pesoLiquido, 3)}</td>
                  <td className="px-3 py-2 text-slate-700">{formatNumber(volume.pesoBruto, 3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
