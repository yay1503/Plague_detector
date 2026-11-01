import { Highlight, themes } from "prism-react-renderer";
import type { PairResult, SourceFile, SourceFileType } from "@/lib/similarity";

type CompareViewProps = {
  pair: PairResult;
  fileType: SourceFileType;
  onBack: () => void;
};

function CodePane({ file, language }: { file: SourceFile; language: string }) {
  return (
    <div className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-charcoal-line bg-charcoal/60">
      <div className="truncate border-b border-charcoal-line px-4 py-2 font-display text-xs text-bone" title={file.name}>
        {file.name}
      </div>
      <Highlight code={file.content.replace(/\n$/, "")} language={language} theme={themes.vsDark}>
        {({ tokens, getLineProps, getTokenProps }) => (
          <pre className="max-h-[65vh] overflow-auto py-3 font-display text-xs leading-5">
            {tokens.map((line, i) => {
              const { key: _k, ...lineProps } = getLineProps({ line, key: i }) as Record<string, unknown> & { key?: unknown };
              return (
                <div key={i} {...lineProps} className="flex px-3 hover:bg-ember/5">
                  <span className="mr-4 w-8 shrink-0 select-none text-right text-ash/60">{i + 1}</span>
                  <span>
                    {line.map((token, j) => {
                      const { key: _tk, ...tokenProps } = getTokenProps({ token, key: j }) as Record<string, unknown> & { key?: unknown };
                      return <span key={j} {...tokenProps} />;
                    })}
                  </span>
                </div>
              );
            })}
          </pre>
        )}
      </Highlight>
    </div>
  );
}

export function CompareView({ pair, fileType, onBack }: CompareViewProps) {
  const language = fileType === "py" ? "python" : "cpp";
  return (
    <section className="flex w-full animate-in fade-in slide-in-from-right-4 flex-col gap-4 duration-300">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="rounded-md border border-charcoal-line px-3 py-1.5 font-display text-xs text-ash transition-colors hover:border-ember hover:text-ember"
        >
          ← back
        </button>
        <span className="font-display text-sm text-bone">
          similarity <span className="text-ember tabular-nums">{pair.score}%</span>
        </span>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <CodePane file={pair.a} language={language} />
        <CodePane file={pair.b} language={language} />
      </div>
    </section>
  );
}
