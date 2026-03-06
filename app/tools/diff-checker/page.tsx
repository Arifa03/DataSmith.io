"use client";

import { useState, useMemo, useRef } from "react";
import { PageShell } from "@/components/shell/PageShell";
import { TOOLS } from "@/lib/constants";
import {
  computeDiff,
  prettyPrintJson,
  type DiffLanguage,
  type DiffOptions,
} from "@/lib/tools/diff-checker";
import { cn } from "@/lib/utils";

const LANGUAGES: { value: DiffLanguage; label: string }[] = [
  { value: "json", label: "JSON" },
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "sql", label: "SQL" },
  { value: "yaml", label: "YAML" },
  { value: "plain", label: "Plain Text" },
];

export default function DiffCheckerPage() {
  const tool = TOOLS[3];
  const [textA, setTextA] = useState("");
  const [textB, setTextB] = useState("");
  const [language, setLanguage] = useState<DiffLanguage>("json");
  const [viewMode, setViewMode] = useState<"split" | "inline">("split");
  const [editMode, setEditMode] = useState(true);
  const [options, setOptions] = useState<DiffOptions>({
    ignoreWhitespace: false,
    caseSensitive: true,
    semanticJson: false,
  });
  const scrollARef = useRef<HTMLDivElement>(null);
  const scrollBRef = useRef<HTMLDivElement>(null);

  const result = useMemo(() => {
    if (!textA && !textB) return null;
    const a = language === "json" ? prettyPrintJson(textA) : textA;
    const b = language === "json" ? prettyPrintJson(textB) : textB;
    return computeDiff(a, b, options);
  }, [textA, textB, language, options]);

  const handleScrollA = () => {
    const a = scrollARef.current;
    const b = scrollBRef.current;
    if (a && b && a.scrollTop !== b.scrollTop) b.scrollTop = a.scrollTop;
  };
  const handleScrollB = () => {
    const a = scrollARef.current;
    const b = scrollBRef.current;
    if (a && b && b.scrollTop !== a.scrollTop) a.scrollTop = b.scrollTop;
  };

  const handlePasteA = (e: React.ClipboardEvent) => {
    if (language === "json") {
      const pasted = e.clipboardData.getData("text");
      try {
        const parsed = JSON.parse(pasted);
        e.preventDefault();
        setTextA(JSON.stringify(parsed, null, 2));
      } catch {
        // fallback to default
      }
    }
  };
  const handlePasteB = (e: React.ClipboardEvent) => {
    if (language === "json") {
      const pasted = e.clipboardData.getData("text");
      try {
        const parsed = JSON.parse(pasted);
        e.preventDefault();
        setTextB(JSON.stringify(parsed, null, 2));
      } catch {
        // fallback to default
      }
    }
  };

  return (
    <PageShell
      toolNumber="4"
      icon={tool.icon}
      title={tool.label}
      description={tool.description}
      helpContent={
        <p>
          Paste or type content in both panels. Use the language selector and options to refine the
          diff. Added lines are green, removed red, unchanged have no highlight. Scroll is
          synchronized between panels.
        </p>
      }
    >
      <div className="flex flex-col">
        {/* Controls */}
        <div className="flex flex-wrap items-center gap-4 border-b border-border-subtle bg-surface-base px-6 py-3 dark:border-white/[0.06] dark:bg-surface-sunken">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as DiffLanguage)}
            className="rounded-[6px] border border-border-default bg-surface-raised px-2.5 py-1.5 text-[13px] text-ink-primary focus:border-accent focus:outline-none dark:border-white/[0.1] dark:bg-surface-raised"
          >
            {LANGUAGES.map((l) => (
              <option key={l.value} value={l.value}>{l.label}</option>
            ))}
          </select>
          <div className="flex gap-1 rounded-[8px] bg-surface-sunken p-1 dark:bg-surface-sunken">
            <button
              type="button"
              onClick={() => setViewMode("split")}
              className={cn(
                "rounded-[6px] px-3 py-1.5 text-[13px] font-medium",
                viewMode === "split"
                  ? "bg-surface-raised text-ink-primary shadow-xs dark:bg-surface-raised"
                  : "text-ink-tertiary hover:text-ink-secondary"
              )}
            >
              Split
            </button>
            <button
              type="button"
              onClick={() => setViewMode("inline")}
              className={cn(
                "rounded-[6px] px-3 py-1.5 text-[13px] font-medium",
                viewMode === "inline"
                  ? "bg-surface-raised text-ink-primary shadow-xs dark:bg-surface-raised"
                  : "text-ink-tertiary hover:text-ink-secondary"
              )}
            >
              Inline
            </button>
          </div>
          <label className="flex items-center gap-2 text-[13px] text-ink-secondary">
            <input
              type="checkbox"
              checked={options.ignoreWhitespace}
              onChange={(e) =>
                setOptions((o) => ({ ...o, ignoreWhitespace: e.target.checked }))
              }
            />
            Ignore whitespace
          </label>
          <label className="flex items-center gap-2 text-[13px] text-ink-secondary">
            <input
              type="checkbox"
              checked={options.caseSensitive}
              onChange={(e) =>
                setOptions((o) => ({ ...o, caseSensitive: e.target.checked }))
              }
            />
            Case sensitive
          </label>
          {language === "json" && (
            <label className="flex items-center gap-2 text-[13px] text-ink-secondary">
              <input
                type="checkbox"
                checked={options.semanticJson}
                onChange={(e) =>
                  setOptions((o) => ({ ...o, semanticJson: e.target.checked }))
                }
              />
              Semantic diff
            </label>
          )}
          {result != null && editMode && (
            <button
              type="button"
              onClick={() => setEditMode(false)}
              className="rounded-[8px] bg-ink-primary px-3 py-1.5 text-[13px] font-medium text-white hover:bg-[#333335] dark:bg-ink-primary dark:text-ink-inverse"
            >
              View diff
            </button>
          )}
        </div>

        {/* Summary */}
        {result != null && (
          <div className="flex flex-wrap items-center gap-4 border-b border-border-subtle px-6 py-2.5 dark:border-white/[0.06]">
            <span className="text-[13px] text-ink-secondary">
              {result.additions} addition{result.additions !== 1 ? "s" : ""} · {result.removals}{" "}
              removal{result.removals !== 1 ? "s" : ""} · {result.modifications} modification
              {result.modifications !== 1 ? "s" : ""}
            </span>
            <span className="text-[12px] text-status-success">■ Added</span>
            <span className="text-[12px] text-status-error">■ Removed</span>
            <span className="text-[12px] text-status-warning">■ Changed</span>
            <span className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditMode(true)}
                className="text-[13px] text-accent hover:underline"
              >
                Edit
              </button>
              <span className="text-caption text-ink-tertiary">
                Diff calculated in {result.durationMs}ms
              </span>
            </span>
          </div>
        )}

        {/* Split panels */}
        <div className="grid min-h-[560px] grid-cols-2 divide-x divide-border-subtle dark:divide-white/[0.06]">
          <div className="flex flex-col">
            <div className="flex items-center justify-between border-b border-border-subtle px-4 py-2 dark:border-white/[0.06]">
              <span className="text-label text-ink-tertiary">A — Original</span>
              <span className="text-caption text-ink-tertiary">{textA.length} chars</span>
            </div>
            <div
              ref={scrollARef}
              onScroll={handleScrollA}
              className="flex-1 overflow-auto"
            >
              {result != null && !editMode ? (
                <div className="flex font-mono text-[13px] leading-[1.6]">
                  <div className="w-10 flex-shrink-0 border-r border-border-subtle bg-surface-sunken py-2 pr-2 text-right font-mono text-[11px] text-ink-tertiary dark:border-white/[0.06] dark:bg-surface-sunken">
                    {result.linesA.map((_, i) => (
                      <div key={i} className="block">{i + 1}</div>
                    ))}
                  </div>
                  <div className="min-w-0 flex-1 py-2 pl-4">
                    {result.linesA.map(({ line, type }, i) => (
                      <div
                        key={i}
                        className={cn(
                          "block w-full border-l-2 pl-2",
                          type === "removed" &&
                            "bg-status-error/10 border-status-error",
                          type === "unchanged" && "border-transparent"
                        )}
                        aria-label={type === "removed" ? "Removed line" : undefined}
                      >
                        {line || " "}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <textarea
                  className="h-full min-h-[520px] w-full resize-none border-0 bg-transparent p-4 font-mono text-[13px] text-ink-primary placeholder:text-ink-tertiary focus:outline-none"
                  placeholder="Paste or type original content..."
                  value={textA}
                  onChange={(e) => setTextA(e.target.value)}
                  onPaste={handlePasteA}
                  spellCheck={false}
                />
              )}
            </div>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center justify-between border-b border-border-subtle px-4 py-2 dark:border-white/[0.06]">
              <span className="text-label text-ink-tertiary">B — Modified</span>
              <span className="text-caption text-ink-tertiary">{textB.length} chars</span>
            </div>
            <div
              ref={scrollBRef}
              onScroll={handleScrollB}
              className="flex-1 overflow-auto"
            >
              {result != null && !editMode ? (
                <div className="flex font-mono text-[13px] leading-[1.6]">
                  <div className="w-10 flex-shrink-0 border-r border-border-subtle bg-surface-sunken py-2 pr-2 text-right font-mono text-[11px] text-ink-tertiary dark:border-white/[0.06] dark:bg-surface-sunken">
                    {result.linesB.map((_, i) => (
                      <div key={i} className="block">{i + 1}</div>
                    ))}
                  </div>
                  <div className="min-w-0 flex-1 py-2 pl-4">
                    {result.linesB.map(({ line, type }, i) => (
                      <div
                        key={i}
                        className={cn(
                          "block w-full border-l-2 pl-2",
                          type === "added" &&
                            "bg-status-success/10 border-status-success",
                          type === "unchanged" && "border-transparent"
                        )}
                        aria-label={type === "added" ? "Added line" : undefined}
                      >
                        {line || " "}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <textarea
                  className="h-full min-h-[520px] w-full resize-none border-0 bg-transparent p-4 font-mono text-[13px] text-ink-primary placeholder:text-ink-tertiary focus:outline-none"
                  placeholder="Paste or type modified content..."
                  value={textB}
                  onChange={(e) => setTextB(e.target.value)}
                  onPaste={handlePasteB}
                  spellCheck={false}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
