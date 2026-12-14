export interface RawXmlViewerProps {
  xml: string;
}

export function RawXmlViewer({ xml }: RawXmlViewerProps) {
  return (
    <pre className="max-h-[70vh] overflow-auto rounded-md border border-slate-200 bg-slate-900 p-4 text-xs text-slate-100">
      <code>{xml}</code>
    </pre>
  );
}
