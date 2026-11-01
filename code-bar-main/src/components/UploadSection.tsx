import { useCallback, useRef, useState, type DragEvent } from "react";
import { toast } from "sonner";
import { hasExtension, type SourceFileType } from "@/lib/similarity";

type UploadSectionProps = {
  onFilesChange?: (files: File[]) => void;
  onSubmit?: (files: File[], fileType: SourceFileType) => void;
};

export type { SourceFileType };

export const MIN_FILES = 2;

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function UploadSection({ onFilesChange, onSubmit }: UploadSectionProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [fileType, setFileType] = useState<SourceFileType>("cpp");
  const [dragOver, setDragOver] = useState(false);
  const onFilesChangeRef = useRef(onFilesChange);
  const onSubmitRef = useRef(onSubmit);
  const fileTypeRef = useRef(fileType);
  const filesRef = useRef(files);
  onFilesChangeRef.current = onFilesChange;
  onSubmitRef.current = onSubmit;
  fileTypeRef.current = fileType;
  filesRef.current = files;

  const commit = (next: File[]) => {
    filesRef.current = next;
    setFiles(next);
    onFilesChangeRef.current?.(next);
  };

  const addFiles = useCallback((incoming: FileList | File[] | null) => {
    if (!incoming || incoming.length === 0) return;
    const type = fileTypeRef.current;
    const prev = filesRef.current;
    const seen = new Set(prev.map((f) => f.name));
    const next = [...prev];
    const rejected: string[] = [];
    const dupes: string[] = [];
    for (const file of Array.from(incoming)) {
      if (!hasExtension(file.name, type)) rejected.push(file.name);
      else if (seen.has(file.name)) dupes.push(file.name);
      else {
        seen.add(file.name);
        next.push(file);
      }
    }
    if (rejected.length)
      toast.error(`Only .${type} files allowed`, { description: rejected.join(", ") });
    if (dupes.length) toast.warning("Duplicate files skipped", { description: dupes.join(", ") });
    if (next.length !== prev.length) commit(next);
  }, []);

  const removeFile = useCallback((index: number) => {
    commit(filesRef.current.filter((_, i) => i !== index));
  }, []);

  const changeType = (type: SourceFileType) => {
    setFileType(type);
    fileTypeRef.current = type;
    const kept = filesRef.current.filter((f) => hasExtension(f.name, type));
    if (kept.length !== filesRef.current.length) {
      toast.info(`Removed files that aren't .${type}`);
      commit(kept);
    }
  };

  const submit = () => {
    if (files.length < MIN_FILES) {
      toast.error(`Add at least ${MIN_FILES} .${fileType} files to compare`);
      return;
    }
    onSubmitRef.current?.(files, fileType);
  };

  // Built on demand so the picker input never participates in SSR hydration.
  const openPicker = useCallback(() => {
    const input = document.createElement("input");
    input.type = "file";
    input.multiple = true;
    input.accept = `.${fileTypeRef.current}`;
    input.onchange = () => {
      addFiles(input.files);
    };
    input.click();
  }, [addFiles]);

  const onDrop = useCallback(
    (e: DragEvent<HTMLElement>) => {
      e.preventDefault();
      setDragOver(false);
      addFiles(e.dataTransfer.files);
    },
    [addFiles],
  );

  const hasFiles = files.length > 0;

  return (
    <section className="flex w-full max-w-lg flex-col gap-3">
      <div className="flex items-center gap-3">
        <label
          htmlFor="source-file-type"
          className="font-display text-xs uppercase tracking-wider text-ash"
        >
          file type
        </label>
        <select
          id="source-file-type"
          value={fileType}
          onChange={(e) => changeType(e.target.value as SourceFileType)}
          className="cursor-pointer rounded-md border border-ember/40 bg-charcoal px-3 py-1.5 font-display text-sm text-bone outline-none transition-colors hover:border-ember focus:border-ember"
        >
          <option value="cpp">.cpp</option>
          <option value="py">.py</option>
        </select>
      </div>

      <div
        role="button"
        tabIndex={0}
        aria-label={hasFiles ? "Add more files" : "Upload files"}
        onClick={openPicker}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openPicker();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={
          hasFiles
            ? `flex min-h-[84px] w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-ember/50 bg-ember/5 px-4 py-4 font-display text-sm transition-colors select-none ${
                dragOver ? "border-ember bg-ember/15" : "hover:bg-ember/10"
              }`
            : `flex min-h-[176px] w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-ember/50 bg-ember/5 px-4 py-8 font-display transition-colors select-none ${
                dragOver ? "border-ember bg-ember/15" : "hover:bg-ember/10"
              }`
        }
      >
        {hasFiles ? (
          <>
            <span className="text-ash">+ add files</span>
            <span className="text-xs text-charcoal-line">
              {files.length} file{files.length === 1 ? "" : "s"} selected
            </span>
          </>
        ) : (
          <>
            <span className="text-2xl text-ember/70">+</span>
            <span className="text-sm text-ash">drop files here or click to browse</span>
          </>
        )}
      </div>

      {hasFiles && (
        <>
          <ol className="overflow-hidden rounded-lg border border-charcoal-line">
            {files.map((file, index) => (
              <li
                key={`${file.name}-${file.lastModified}-${index}`}
                className="flex items-center gap-3 border-b border-charcoal-line px-3 py-2 font-display text-sm last:border-b-0"
              >
                <span className="w-6 shrink-0 text-right text-xs text-ash">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1 truncate text-bone" title={file.name}>
                  {file.name}
                </span>
                <span className="shrink-0 text-xs text-ash">{formatSize(file.size)}</span>
                <button
                  type="button"
                  aria-label={`Remove ${file.name}`}
                  onClick={() => removeFile(index)}
                  className="shrink-0 rounded px-1 text-charcoal-line transition-colors hover:text-ember"
                >
                  ✕
                </button>
              </li>
            ))}
          </ol>

          {files.length < MIN_FILES && (
            <p className="text-center font-display text-xs text-ash">
              add at least {MIN_FILES} files to compare
            </p>
          )}
          <button
            type="button"
            aria-label="Check files"
            onClick={submit}
            aria-disabled={files.length < MIN_FILES}
            className="flex items-center justify-center gap-2 rounded-lg border border-ember/60 bg-ember/10 px-4 py-2 font-display text-sm text-ember transition-all hover:-translate-y-px hover:bg-ember/20 aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:hover:translate-y-0 aria-disabled:hover:bg-ember/10"
          >
            <svg
              viewBox="0 0 16 16"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="square"
              aria-hidden="true"
            >
              <path d="M2.5 8.5l3.5 3.5 7.5-8" />
            </svg>
            <span>check</span>
          </button>
        </>
      )}
    </section>
  );
}
