import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { DropZone } from "./DropZone";

function makeFile(name: string, content = "conteúdo"): File {
  return new File([content], name, { type: "text/plain" });
}

describe("DropZone", () => {
  it("shows an error and does not call onFiles when a non-XML file is selected", () => {
    const onFiles = vi.fn();
    render(<DropZone onFiles={onFiles} />);

    const input = screen.getByTestId("file-input") as HTMLInputElement;
    fireEvent.change(input, { target: { files: [makeFile("nota.pdf")] } });

    expect(screen.getByRole("alert")).toHaveTextContent(/nenhum arquivo xml válido/i);
    expect(onFiles).not.toHaveBeenCalled();
  });

  it("calls onFiles with valid .xml files and clears any previous error", () => {
    const onFiles = vi.fn();
    render(<DropZone onFiles={onFiles} />);

    const input = screen.getByTestId("file-input") as HTMLInputElement;
    fireEvent.change(input, { target: { files: [makeFile("nota.pdf")] } });
    expect(screen.getByRole("alert")).toBeInTheDocument();

    fireEvent.change(input, { target: { files: [makeFile("nota.xml", "<NFe></NFe>")] } });

    expect(onFiles).toHaveBeenCalledTimes(1);
    expect(onFiles.mock.calls[0]?.[0]).toHaveLength(1);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("filters out non-XML files from a mixed drop, keeping only the valid ones", () => {
    const onFiles = vi.fn();
    render(<DropZone onFiles={onFiles} />);

    const input = screen.getByTestId("file-input") as HTMLInputElement;
    fireEvent.change(input, {
      target: { files: [makeFile("nota.xml", "<NFe></NFe>"), makeFile("leia-me.txt")] },
    });

    expect(onFiles).toHaveBeenCalledTimes(1);
    const arquivos = onFiles.mock.calls[0]?.[0] as File[];
    expect(arquivos).toHaveLength(1);
    expect(arquivos[0]?.name).toBe("nota.xml");
  });
});
