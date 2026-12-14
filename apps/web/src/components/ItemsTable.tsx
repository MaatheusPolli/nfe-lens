import { useMemo, useState } from "react";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  useReactTable,
} from "@tanstack/react-table";
import type { Item } from "@nfe-lens/core";
import { formatCurrency, formatNumber } from "../lib/format";

export interface ItemsTableProps {
  itens: Item[];
}

const columnHelper = createColumnHelper<Item>();

const columns = [
  columnHelper.accessor("numero", { header: "#" }),
  columnHelper.accessor((item) => item.produto.codigo, { id: "codigo", header: "Código" }),
  columnHelper.accessor((item) => item.produto.descricao, { id: "descricao", header: "Descrição" }),
  columnHelper.accessor((item) => item.produto.ncm, { id: "ncm", header: "NCM" }),
  columnHelper.accessor((item) => item.produto.cfop, { id: "cfop", header: "CFOP" }),
  columnHelper.accessor((item) => item.produto.quantidadeComercial, {
    id: "quantidade",
    header: "Qtd.",
    cell: (ctx) => `${formatNumber(ctx.getValue(), 4)} ${ctx.row.original.produto.unidadeComercial}`,
  }),
  columnHelper.accessor((item) => item.produto.valorUnitarioComercial, {
    id: "valorUnitario",
    header: "Vlr. Unit.",
    cell: (ctx) => formatCurrency(ctx.getValue()),
  }),
  columnHelper.accessor((item) => item.produto.valorProduto, {
    id: "valorProduto",
    header: "Vlr. Produto",
    cell: (ctx) => formatCurrency(ctx.getValue()),
  }),
];

export function ItemsTable({ itens }: ItemsTableProps) {
  const [busca, setBusca] = useState("");

  const data = useMemo(
    () =>
      itens.filter((item) => {
        const termo = busca.trim().toLowerCase();
        if (!termo) return true;
        return (
          item.produto.descricao.toLowerCase().includes(termo) ||
          item.produto.codigo.toLowerCase().includes(termo) ||
          item.produto.ncm.includes(termo)
        );
      }),
    [itens, busca],
  );

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  return (
    <div>
      <input
        type="search"
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        placeholder="Buscar por código, descrição ou NCM…"
        aria-label="Buscar produto"
        className="mb-3 w-full max-w-sm rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
      />
      <div className="overflow-x-auto rounded-md border border-slate-200">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-600"
                  >
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="whitespace-nowrap px-3 py-2 text-slate-700">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
            {data.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-3 py-6 text-center text-slate-500">
                  Nenhum item encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
