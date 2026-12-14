import type { NfeDocument } from "@nfe-lens/core";
import { formatCurrency, formatData, formatDocumento } from "../lib/format";

export interface NfeSummaryProps {
  documento: NfeDocument;
}

function Campo({ label, valor, className }: { label: string; valor: string; className?: string }) {
  return (
    <div className={className}>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-0.5 break-all text-sm text-slate-900">{valor}</dd>
    </div>
  );
}

export function NfeSummary({ documento }: NfeSummaryProps) {
  const { ide, emitente, destinatario, totais, protocolo, avisos } = documento;

  return (
    <div className="space-y-6">
      {avisos.length > 0 && (
        <div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
          <p className="font-medium">{avisos.length} aviso(s) encontrado(s):</p>
          <ul className="mt-1 list-inside list-disc">
            {avisos.map((aviso, index) => (
              <li key={index}>{aviso.message}</li>
            ))}
          </ul>
        </div>
      )}

      <section>
        <h3 className="mb-2 text-sm font-semibold text-slate-700">Identificação</h3>
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Campo label="Modelo" valor={ide.modelo === "55" ? "55 — NF-e" : "65 — NFC-e"} />
          <Campo label="Número" valor={String(ide.numero)} />
          <Campo label="Série" valor={String(ide.serie)} />
          <Campo label="Emissão" valor={formatData(ide.dataEmissao)} />
          <Campo
            label="Chave de acesso"
            valor={documento.chaveAcesso}
            className="col-span-2 sm:col-span-4"
          />
          <Campo label="Ambiente" valor={ide.ambiente === "1" ? "Produção" : "Homologação"} />
          <Campo label="Natureza da operação" valor={ide.natureza || "—"} />
          {protocolo && (
            <Campo
              label="Protocolo"
              valor={`${protocolo.numero} (${protocolo.motivo})`}
              className="col-span-2"
            />
          )}
        </dl>
      </section>

      <section className="grid gap-6 sm:grid-cols-2">
        <div>
          <h3 className="mb-2 text-sm font-semibold text-slate-700">Emitente</h3>
          <dl className="space-y-2">
            <Campo label={emitente.tipoDocumento} valor={formatDocumento(emitente.documento)} />
            <Campo label="Nome" valor={emitente.nome} />
            {emitente.endereco && (
              <Campo
                label="Endereço"
                valor={`${emitente.endereco.municipio}/${emitente.endereco.uf}`}
              />
            )}
          </dl>
        </div>
        <div>
          <h3 className="mb-2 text-sm font-semibold text-slate-700">Destinatário</h3>
          {destinatario ? (
            <dl className="space-y-2">
              <Campo label={destinatario.tipoDocumento} valor={formatDocumento(destinatario.documento)} />
              <Campo label="Nome" valor={destinatario.nome} />
              {destinatario.endereco && (
                <Campo
                  label="Endereço"
                  valor={`${destinatario.endereco.municipio}/${destinatario.endereco.uf}`}
                />
              )}
            </dl>
          ) : (
            <p className="text-sm text-slate-500">Não informado (consumidor não identificado).</p>
          )}
        </div>
      </section>

      <section>
        <h3 className="mb-2 text-sm font-semibold text-slate-700">Totais</h3>
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Campo label="Produtos" valor={formatCurrency(totais.valorProdutos)} />
          <Campo label="ICMS" valor={formatCurrency(totais.valorIcms)} />
          <Campo label="ICMS ST" valor={formatCurrency(totais.valorIcmsSt)} />
          <Campo label="IPI" valor={formatCurrency(totais.valorIpi)} />
          <Campo label="PIS" valor={formatCurrency(totais.valorPis)} />
          <Campo label="COFINS" valor={formatCurrency(totais.valorCofins)} />
          <Campo label="Desconto" valor={formatCurrency(totais.valorDesconto)} />
          <Campo label="Total da nota" valor={formatCurrency(totais.valorNotaFiscal)} />
        </dl>
      </section>
    </div>
  );
}
