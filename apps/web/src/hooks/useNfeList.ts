import { useCallback, useMemo, useState } from "react";
import { parseNfeFile } from "./useNfeParser";
import type { ParsedNfe } from "../lib/types";

export interface UseNfeList {
  itens: ParsedNfe[];
  selecionadoId: string | undefined;
  selecionado: ParsedNfe | undefined;
  adicionarArquivos: (files: FileList | File[]) => Promise<void>;
  remover: (id: string) => void;
  selecionar: (id: string) => void;
}

const ACEITA_EXTENSAO = /\.xml$/i;

/** Gerencia a lista de XMLs carregados (RF08 — lote) e qual está selecionado para visualização. */
export function useNfeList(): UseNfeList {
  const [itens, setItens] = useState<ParsedNfe[]>([]);
  const [selecionadoId, setSelecionadoId] = useState<string | undefined>(undefined);

  const adicionarArquivos = useCallback(async (files: FileList | File[]) => {
    const arquivosXml = Array.from(files).filter((f) => ACEITA_EXTENSAO.test(f.name));
    const parsed = await Promise.all(arquivosXml.map(parseNfeFile));
    if (parsed.length === 0) return;

    setItens((atual) => [...atual, ...parsed]);
    setSelecionadoId((atual) => atual ?? parsed[0]?.id);
  }, []);

  const remover = useCallback(
    (id: string) => {
      const restantes = itens.filter((item) => item.id !== id);
      setItens(restantes);
      setSelecionadoId((selecionadoAtual) => (selecionadoAtual === id ? restantes[0]?.id : selecionadoAtual));
    },
    [itens],
  );

  const selecionar = useCallback((id: string) => setSelecionadoId(id), []);

  const selecionado = useMemo(
    () => itens.find((item) => item.id === selecionadoId),
    [itens, selecionadoId],
  );

  return { itens, selecionadoId, selecionado, adicionarArquivos, remover, selecionar };
}
