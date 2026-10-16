import { useMemo } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "./ui/Card";
import { ScrollArea } from "./ui/ScrollArea";
import { Badge } from "./ui/Badge";
import { FileCode2 } from "lucide-react";

function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

/**
 * Renders a single code line with optional match highlighting.
 */
function CodeLine({ lineNumber, content, isMatched, matchLabel }) {
  return (
    <div
      className={cn(
        "group flex items-stretch text-[13px] leading-6 transition-colors duration-150",
        isMatched
          ? "bg-red-500/10 border-l-[3px] border-l-red-500"
          : "border-l-[3px] border-l-transparent hover:bg-zinc-800/50"
      )}
    >
      {/* Line number gutter */}
      <span
        className={cn(
          "flex w-12 shrink-0 select-none items-center justify-end pr-4 font-mono text-[11px]",
          isMatched ? "text-red-400/70" : "text-zinc-600"
        )}
      >
        {lineNumber}
      </span>

      {/* Code content */}
      <span className="flex-1 whitespace-pre font-mono text-zinc-300 pr-4">
        {content}
      </span>

      {/* Match label pill (appears on hover for matched lines) */}
      {isMatched && matchLabel && (
        <span className="mr-3 flex shrink-0 items-center opacity-0 group-hover:opacity-100 transition-opacity">
          <span className="rounded bg-red-500/20 px-1.5 py-0.5 font-mono text-[10px] text-red-400 border border-red-500/20">
            {matchLabel}
          </span>
        </span>
      )}
    </div>
  );
}

/**
 * DiffViewer — Side-by-side code comparison with AST match highlighting.
 *
 * Props:
 *   file1: { name: string, content: string }
 *   file2: { name: string, content: string }
 *   matches: Array<{ file1Lines: number[], file2Lines: number[], label?: string }>
 */
export default function DiffViewer({ file1, file2, matches = [] }) {
  // Pre-compute matched line sets for O(1) lookup
  const { file1Matched, file2Matched } = useMemo(() => {
    const f1 = new Map();
    const f2 = new Map();
    matches.forEach((match) => {
      const label = match.label || "match";
      match.file1Lines.forEach((ln) => f1.set(ln, label));
      match.file2Lines.forEach((ln) => f2.set(ln, label));
    });
    return { file1Matched: f1, file2Matched: f2 };
  }, [matches]);

  const lines1 = file1?.content?.split("\n") || [];
  const lines2 = file2?.content?.split("\n") || [];

  const matchCount = matches.length;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* File A */}
      <Card className="overflow-hidden">
        <CardHeader className="flex-row items-center justify-between space-y-0 border-b border-zinc-800 bg-zinc-900/90">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-violet-500/15">
              <FileCode2 className="h-4 w-4 text-violet-400" />
            </div>
            <CardTitle className="font-mono text-xs tracking-wide">
              {file1?.name || "source_a.cpp"}
            </CardTitle>
          </div>
          <Badge variant="secondary" className="font-mono text-[10px]">
            {lines1.length} lines
          </Badge>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-[420px]">
            <div className="py-2">
              {lines1.map((line, i) => (
                <CodeLine
                  key={i}
                  lineNumber={i + 1}
                  content={line}
                  isMatched={file1Matched.has(i + 1)}
                  matchLabel={file1Matched.get(i + 1)}
                />
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* File B */}
      <Card className="overflow-hidden">
        <CardHeader className="flex-row items-center justify-between space-y-0 border-b border-zinc-800 bg-zinc-900/90">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-violet-500/15">
              <FileCode2 className="h-4 w-4 text-violet-400" />
            </div>
            <CardTitle className="font-mono text-xs tracking-wide">
              {file2?.name || "source_b.cpp"}
            </CardTitle>
          </div>
          <Badge variant="secondary" className="font-mono text-[10px]">
            {lines2.length} lines
          </Badge>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-[420px]">
            <div className="py-2">
              {lines2.map((line, i) => (
                <CodeLine
                  key={i}
                  lineNumber={i + 1}
                  content={line}
                  isMatched={file2Matched.has(i + 1)}
                  matchLabel={file2Matched.get(i + 1)}
                />
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
