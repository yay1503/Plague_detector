import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { UploadSection } from "@/components/UploadSection";

function makeFile(name: string, size: number): File {
  return new File(["x".repeat(size)], name, { type: "text/plain" });
}

function dropFiles(zone: HTMLElement, files: File[]) {
  fireEvent.drop(zone, { dataTransfer: { files } });
}

describe("UploadSection", () => {
  it("never shows the supported-types text or source A/B buttons", () => {
    render(<UploadSection />);
    expect(screen.queryByText(/supports/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/source file a/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/source file b/i)).not.toBeInTheDocument();
  });

  it("offers a file-type selector with cpp and py options", () => {
    render(<UploadSection />);
    const select = screen.getByRole("combobox", {
      name: "file type",
    }) as HTMLSelectElement;
    const options = Array.from(select.options).map((o) => o.value);
    expect(options).toEqual(["cpp", "py"]);
    expect(select).toHaveValue("cpp");
  });

  it("condenses the drop zone and lists selected files in order", () => {
    const onFilesChange = vi.fn();
    render(<UploadSection onFilesChange={onFilesChange} />);
    const zone = screen.getByRole("button", { name: "Upload files" });

    dropFiles(zone, [makeFile("main.cpp", 2048), makeFile("util.cpp", 128)]);

    expect(onFilesChange).toHaveBeenCalledTimes(1);
    expect(onFilesChange).toHaveBeenLastCalledWith(expect.objectContaining({ length: 2 }));

    expect(screen.getByText("2 files selected")).toBeInTheDocument();
    expect(screen.getByText("main.cpp")).toBeInTheDocument();
    expect(screen.getByText("util.cpp")).toBeInTheDocument();
    expect(screen.getByText("01")).toBeInTheDocument();
    expect(screen.getByText("02")).toBeInTheDocument();

    // Adding more files keeps them in the same ordered list.
    dropFiles(screen.getByRole("button", { name: "Add more files" }), [
      makeFile("helper.cpp", 512),
    ]);
    expect(onFilesChange).toHaveBeenCalledTimes(2);
    expect(onFilesChange).toHaveBeenLastCalledWith(expect.objectContaining({ length: 3 }));
    expect(screen.getByText("3 files selected")).toBeInTheDocument();
    expect(screen.getByText("03")).toBeInTheDocument();
  });

  it("removes a file from the list", () => {
    const onFilesChange = vi.fn();
    render(<UploadSection onFilesChange={onFilesChange} />);
    dropFiles(screen.getByRole("button", { name: "Upload files" }), [
      makeFile("main.cpp", 2048),
      makeFile("util.cpp", 128),
    ]);

    fireEvent.click(screen.getByRole("button", { name: "Remove util.cpp" }));

    expect(screen.queryByText("util.cpp")).not.toBeInTheDocument();
    expect(screen.getByText("1 file selected")).toBeInTheDocument();
    expect(onFilesChange).toHaveBeenLastCalledWith(expect.objectContaining({ length: 1 }));
  });

  it("shows a check button once files are added and reports the selection", () => {
    const onSubmit = vi.fn();
    render(<UploadSection onSubmit={onSubmit} />);
    expect(screen.queryByRole("button", { name: /check/i })).not.toBeInTheDocument();

    dropFiles(screen.getByRole("button", { name: "Upload files" }), [
      makeFile("main.cpp", 2048),
    ]);

    const check = screen.getByRole("button", { name: /check/i });
    fireEvent.click(check);
    expect(onSubmit).not.toHaveBeenCalled();

    dropFiles(screen.getByRole("button", { name: "Add more files" }), [makeFile("b.cpp", 10)]);
    fireEvent.click(check);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenLastCalledWith(expect.objectContaining({ length: 2 }), "cpp");
  });

  it("rejects files that don't match the selected type and duplicates", () => {
    const onFilesChange = vi.fn();
    render(<UploadSection onFilesChange={onFilesChange} />);
    dropFiles(screen.getByRole("button", { name: "Upload files" }), [
      makeFile("a.cpp", 10), makeFile("b.py", 10), makeFile("a.cpp", 10),
    ]);
    expect(screen.getByText("1 file selected")).toBeInTheDocument();
    expect(screen.queryByText("b.py")).not.toBeInTheDocument();
  });
});
