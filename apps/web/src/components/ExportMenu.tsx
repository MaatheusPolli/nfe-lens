import { toCsv, toJson, type NfeDocument } from "@nfe-lens/core";

export interface ExportMenuProps {
  documento: NfeDocument;
}

function baixarArquivo(conteudo: string, nomeArquivo: string, tipo: string): void {
  const blob = new Blob([conteudo], { type: tipo });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = nomeArquivo;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function ExportMenu({ documento }: ExportMenuProps) {
  const base = documento.chaveAcesso || `nfe-${documento.ide.numero}`;

  return (
    <div className="flex gap-2">
      <button
        type="button"
        onClick={() => baixarArquivo(toJson(documento), `${base}.json`, "application/json")}
        className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        Exportar JSON
      </button>
      <button
        type="button"
        onClick={() => baixarArquivo(toCsv(documento), `${base}-itens.csv`, "text/csv;charset=utf-8")}
        className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        Exportar CSV (itens)
      </button>
    </div>
  );
}
