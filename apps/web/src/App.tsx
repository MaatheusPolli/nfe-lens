import { useState } from "react";
import { DropZone } from "./components/DropZone";
import { NfeSummary } from "./components/NfeSummary";
import { ItemsTable } from "./components/ItemsTable";
import { TaxesTable } from "./components/TaxesTable";
import { TransportPanel } from "./components/TransportPanel";
import { BillingPanel } from "./components/BillingPanel";
import { RawXmlViewer } from "./components/RawXmlViewer";
import { ExportMenu } from "./components/ExportMenu";
import { useNfeList } from "./hooks/useNfeList";

const ABAS = ["Resumo", "Itens", "Tributos", "Transporte", "Cobrança", "XML bruto"] as const;
type Aba = (typeof ABAS)[number];

export default function App() {
  const { itens, selecionado, selecionadoId, adicionarArquivos, remover, selecionar } = useNfeList();
  const [aba, setAba] = useState<Aba>("Resumo");

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">NFe Lens</h1>
        <p className="text-sm text-slate-600">
          Visualizador de NF-e (modelo 55) e NFC-e (modelo 65) — processamento 100% no navegador.
        </p>
      </header>

      <div className="mb-6">
        <DropZone onFiles={adicionarArquivos} />
      </div>

      {itens.length > 0 && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
          <aside>
            <h2 className="mb-2 text-sm font-semibold text-slate-700">
              Notas carregadas ({itens.length})
            </h2>
            <ul className="space-y-1">
              {itens.map((parsed) => (
                <li key={parsed.id}>
                  <button
                    type="button"
                    onClick={() => selecionar(parsed.id)}
                    className={`flex w-full items-center justify-between gap-2 rounded-md border px-3 py-2 text-left text-sm ${
                      parsed.id === selecionadoId
                        ? "border-blue-400 bg-blue-50 text-blue-900"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span className="truncate">{parsed.fileName}</span>
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        parsed.result.ok ? "bg-green-500" : "bg-red-500"
                      }`}
                      aria-label={parsed.result.ok ? "Processada com sucesso" : "Erro no processamento"}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => remover(parsed.id)}
                    className="mt-0.5 text-xs text-slate-400 hover:text-red-600"
                  >
                    remover
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          <main>
            {!selecionado ? (
              <p className="text-sm text-slate-500">Selecione uma nota na lista ao lado.</p>
            ) : !selecionado.result.ok ? (
              <div className="rounded-md border border-red-300 bg-red-50 p-4">
                <p className="mb-2 text-sm font-semibold text-red-800">
                  Não foi possível processar {selecionado.fileName}:
                </p>
                <ul className="list-inside list-disc text-sm text-red-700">
                  {selecionado.result.errors.map((error, index) => (
                    <li key={index}>{error.message}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <nav className="flex gap-1 rounded-md bg-slate-100 p-1">
                    {ABAS.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setAba(item)}
                        className={`rounded px-3 py-1.5 text-sm font-medium transition-colors ${
                          aba === item ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </nav>
                  <ExportMenu documento={selecionado.result.value} />
                </div>

                {aba === "Resumo" && <NfeSummary documento={selecionado.result.value} />}
                {aba === "Itens" && <ItemsTable itens={selecionado.result.value.itens} />}
                {aba === "Tributos" && <TaxesTable itens={selecionado.result.value.itens} />}
                {aba === "Transporte" && <TransportPanel transporte={selecionado.result.value.transporte} />}
                {aba === "Cobrança" && (
                  <BillingPanel
                    cobranca={selecionado.result.value.cobranca}
                    pagamentos={selecionado.result.value.pagamentos}
                  />
                )}
                {aba === "XML bruto" && <RawXmlViewer xml={selecionado.xml} />}
              </div>
            )}
          </main>
        </div>
      )}
    </div>
  );
}
