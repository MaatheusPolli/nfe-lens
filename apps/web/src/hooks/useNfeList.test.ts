import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useNfeList } from "./useNfeList";

function xmlFile(name: string, content: string): File {
  return new File([content], name, { type: "text/xml" });
}

describe("useNfeList", () => {
  it("selects the first added file automatically", async () => {
    const { result } = renderHook(() => useNfeList());

    await act(async () => {
      await result.current.adicionarArquivos([xmlFile("a.xml", "<invalido")]);
    });

    await waitFor(() => expect(result.current.itens).toHaveLength(1));
    expect(result.current.selecionadoId).toBe(result.current.itens[0]?.id);
  });

  it("ignores non-XML files", async () => {
    const { result } = renderHook(() => useNfeList());

    await act(async () => {
      await result.current.adicionarArquivos([xmlFile("leia-me.txt", "não é xml")]);
    });

    expect(result.current.itens).toHaveLength(0);
  });

  it("auto-selects the next remaining item when the selected one is removed (regression)", async () => {
    const { result } = renderHook(() => useNfeList());

    await act(async () => {
      await result.current.adicionarArquivos([
        xmlFile("a.xml", "<a/>"),
        xmlFile("b.xml", "<b/>"),
      ]);
    });
    await waitFor(() => expect(result.current.itens).toHaveLength(2));

    const primeiroId = result.current.itens[0]!.id;
    const segundoId = result.current.itens[1]!.id;
    expect(result.current.selecionadoId).toBe(primeiroId);

    act(() => result.current.remover(primeiroId));

    expect(result.current.itens).toHaveLength(1);
    expect(result.current.selecionadoId).toBe(segundoId);
  });

  it("clears selection when the last remaining item is removed", async () => {
    const { result } = renderHook(() => useNfeList());

    await act(async () => {
      await result.current.adicionarArquivos([xmlFile("a.xml", "<a/>")]);
    });
    await waitFor(() => expect(result.current.itens).toHaveLength(1));

    const id = result.current.itens[0]!.id;
    act(() => result.current.remover(id));

    expect(result.current.itens).toHaveLength(0);
    expect(result.current.selecionadoId).toBeUndefined();
  });

  it("does not change the selection when removing a non-selected item", async () => {
    const { result } = renderHook(() => useNfeList());

    await act(async () => {
      await result.current.adicionarArquivos([
        xmlFile("a.xml", "<a/>"),
        xmlFile("b.xml", "<b/>"),
      ]);
    });
    await waitFor(() => expect(result.current.itens).toHaveLength(2));

    const primeiroId = result.current.itens[0]!.id;
    const segundoId = result.current.itens[1]!.id;

    act(() => result.current.remover(segundoId));

    expect(result.current.selecionadoId).toBe(primeiroId);
  });
});
