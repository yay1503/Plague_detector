import { useState, useCallback, useRef } from "react";
import { Upload, FileCode2, X, CheckCircle2 } from "lucide-react";

function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

export default function DropZone({ onFilesAccepted }) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [files, setFiles] = useState({ file1: null, file2: null });
  const inputRef1 = useRef(null);
  const inputRef2 = useRef(null);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const readFileContent = (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.readAsText(file);
    });
  };

  const processFiles = useCallback(
    async (droppedFiles) => {
      const cppFiles = Array.from(droppedFiles).filter(
        (f) => f.name.endsWith(".cpp") || f.name.endsWith(".c") || f.name.endsWith(".h") || f.name.endsWith(".hpp")
      );

      if (cppFiles.length === 0) return;

      const newFiles = { ...files };
      for (let i = 0; i < Math.min(cppFiles.length, 2); i++) {
        const content = await readFileContent(cppFiles[i]);
        const slot = !newFiles.file1 ? "file1" : "file2";
        newFiles[slot] = { name: cppFiles[i].name, content };
      }

      setFiles(newFiles);
      if (newFiles.file1 && newFiles.file2) {
        onFilesAccepted?.(newFiles);
      }
    },
    [files, onFilesAccepted]
  );

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);
      processFiles(e.dataTransfer.files);
    },
    [processFiles]
  );

  const handleFileInput = useCallback(
    async (e, slot) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const content = await readFileContent(file);
      const newFiles = { ...files, [slot]: { name: file.name, content } };
      setFiles(newFiles);
      if (newFiles.file1 && newFiles.file2) {
        onFilesAccepted?.(newFiles);
      }
    },
    [files, onFilesAccepted]
  );

  const removeFile = (slot) => {
    setFiles((prev) => ({ ...prev, [slot]: null }));
  };

  const bothLoaded = files.file1 && files.file2;

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        "relative rounded-xl border-2 border-dashed p-8 transition-all duration-300 ease-out",
        isDragOver
          ? "border-violet-500 bg-violet-500/10 shadow-[0_0_30px_rgba(139,92,246,0.15)] scale-[1.01]"
          : "border-zinc-700/60 bg-zinc-900/50 hover:border-zinc-600 hover:bg-zinc-900/70",
        bothLoaded && "border-emerald-500/50 bg-emerald-500/5"
      )}
    >
      {/* Animated gradient border glow on drag */}
      {isDragOver && (
        <div className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-r from-violet-500/10 via-fuchsia-500/10 to-violet-500/10 animate-pulse" />
      )}

      <div className="relative flex flex-col items-center gap-4">
        {/* Icon */}
        <div
          className={cn(
            "flex h-14 w-14 items-center justify-center rounded-full transition-all duration-300",
            isDragOver
              ? "bg-violet-500/20 text-violet-400 scale-110"
              : bothLoaded
              ? "bg-emerald-500/20 text-emerald-400"
              : "bg-zinc-800 text-zinc-500"
          )}
        >
          {bothLoaded ? (
            <CheckCircle2 className="h-7 w-7" />
          ) : (
            <Upload className="h-7 w-7" />
          )}
        </div>

        {/* Title */}
        <div className="text-center">
          <p className="text-sm font-medium text-zinc-200">
            {isDragOver
              ? "Drop your C++ files here"
              : bothLoaded
              ? "Both files loaded — ready to analyze"
              : "Drag & drop two .cpp files to compare"}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Supports .cpp, .c, .h, .hpp files
          </p>
        </div>

        {/* File slots */}
        <div className="mt-2 flex w-full max-w-lg gap-3">
          {/* File 1 */}
          <div className="flex-1">
            {files.file1 ? (
              <div className="flex items-center gap-2 rounded-lg border border-zinc-700/80 bg-zinc-800/80 px-3 py-2.5 text-xs">
                <FileCode2 className="h-4 w-4 shrink-0 text-violet-400" />
                <span className="truncate text-zinc-300 font-mono">
                  {files.file1.name}
                </span>
                <button
                  onClick={() => removeFile("file1")}
                  className="ml-auto shrink-0 rounded p-0.5 text-zinc-500 hover:bg-zinc-700 hover:text-zinc-300 transition-colors cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => inputRef1.current?.click()}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-zinc-700 bg-zinc-800/40 px-3 py-2.5 text-xs text-zinc-500 hover:border-zinc-600 hover:text-zinc-400 transition-colors cursor-pointer"
              >
                <FileCode2 className="h-4 w-4" />
                <span>Source File A</span>
              </button>
            )}
            <input
              ref={inputRef1}
              type="file"
              accept=".cpp,.c,.h,.hpp"
              className="hidden"
              onChange={(e) => handleFileInput(e, "file1")}
            />
          </div>

          {/* VS divider */}
          <div className="flex items-center">
            <span className="text-[10px] font-bold tracking-widest text-zinc-600">
              VS
            </span>
          </div>

          {/* File 2 */}
          <div className="flex-1">
            {files.file2 ? (
              <div className="flex items-center gap-2 rounded-lg border border-zinc-700/80 bg-zinc-800/80 px-3 py-2.5 text-xs">
                <FileCode2 className="h-4 w-4 shrink-0 text-violet-400" />
                <span className="truncate text-zinc-300 font-mono">
                  {files.file2.name}
                </span>
                <button
                  onClick={() => removeFile("file2")}
                  className="ml-auto shrink-0 rounded p-0.5 text-zinc-500 hover:bg-zinc-700 hover:text-zinc-300 transition-colors cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => inputRef2.current?.click()}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-zinc-700 bg-zinc-800/40 px-3 py-2.5 text-xs text-zinc-500 hover:border-zinc-600 hover:text-zinc-400 transition-colors cursor-pointer"
              >
                <FileCode2 className="h-4 w-4" />
                <span>Source File B</span>
              </button>
            )}
            <input
              ref={inputRef2}
              type="file"
              accept=".cpp,.c,.h,.hpp"
              className="hidden"
              onChange={(e) => handleFileInput(e, "file2")}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
