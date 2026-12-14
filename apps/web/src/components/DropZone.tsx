import { useCallback, useRef, useState, type DragEvent } from "react";

export interface DropZoneProps {
  onFiles: (files: FileList | File[]) => void | Promise<void>;
}

const ACEITA_EXTENSAO = /\.xml$/i;

export function DropZone({ onFiles }: DropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [arrastando, setArrastando] = useState(false);
  const [erro, setErro] = useState<string | undefined>(undefined);

  const processarArquivos = useCallback(
    (files: FileList | File[]) => {
      const lista = Array.from(files);
      const validos = lista.filter((f) => ACEITA_EXTENSAO.test(f.name));

      if (lista.length === 0) return;

      if (validos.length === 0) {
        setErro("Nenhum arquivo XML válido foi selecionado. Selecione um arquivo .xml de NF-e/NFC-e.");
        return;
      }

      setErro(undefined);
      void onFiles(validos);
    },
    [onFiles],
  );

  const handleDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      setArrastando(false);
      processarArquivos(event.dataTransfer.files);
    },
    [processarArquivos],
  );

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        aria-label="Área para soltar arquivos XML de NF-e ou NFC-e"
        onDrop={handleDrop}
        onDragOver={(e) => {
          e.preventDefault();
          setArrastando(true);
        }}
        onDragLeave={() => setArrastando(false)}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-10 text-center transition-colors ${
          arrastando ? "border-blue-500 bg-blue-50" : "border-slate-300 bg-white hover:border-slate-400"
        }`}
      >
        <p className="text-sm font-medium text-slate-700">
          Arraste um ou mais XMLs de NF-e/NFC-e aqui, ou clique para selecionar
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Processamento 100% local — nenhum dado sai do seu navegador.
        </p>
        <input
          ref={inputRef}
          type="file"
          accept=".xml"
          multiple
          className="hidden"
          data-testid="file-input"
          onChange={(e) => {
            if (e.target.files) processarArquivos(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      {erro && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {erro}
        </p>
      )}
    </div>
  );
}
