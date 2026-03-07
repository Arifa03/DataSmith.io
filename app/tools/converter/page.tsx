"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { PageShell } from "@/components/shell/PageShell";
import { OutputBlock } from "@/components/shared/OutputBlock";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { TOOLS } from "@/lib/constants";
import {
  detectFormat,
  convert,
  ConversionError,
  type Format,
} from "@/lib/tools/converter";
import { ArrowDown, ArrowLeftRight, Zap } from "lucide-react";
// import { cn } from "@/lib/utils";

const FORMATS: Format[] = ["json", "yaml", "toml", "xml", "csv"];
const FORMAT_LABELS: Record<Format, string> = {
  json: "JSON",
  yaml: "YAML",
  toml: "TOML",
  xml: "XML",
  csv: "CSV",
};

export default function ConverterPage() {
  const tool = TOOLS[0];
  const [input, setInput] = useState("");
  const [toFormat, setToFormat] = useState<Format>("yaml");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<{ message: string; line?: number } | null>(null);

  const detectedFormat = useMemo(() => detectFormat(input), [input]);
  const fromFormat = detectedFormat ?? toFormat;

  const charCount = input.length;
  const lineCount = input ? input.split(/\r?\n/).length : 0;

  const handleSwap = () => {
    setInput(output);
    setOutput(input);
    setToFormat(fromFormat);
    setError(null);
  };

  const handleConvert = useCallback(() => {
    setError(null);
    const from = detectedFormat;
    if (!from) {
      setError({ message: "Could not detect input format. Paste JSON, YAML, TOML, XML, or CSV." });
      return;
    }
    try {
      const result = convert(input, from, toFormat);
      setOutput(result.output);
    } catch (e) {
      if (e instanceof ConversionError) {
        setError({ message: e.message, line: e.line });
      } else {
        setError({ message: (e as Error).message });
      }
    }
  }, [input, toFormat, detectedFormat]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        handleConvert();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleConvert]);

  return (
    <PageShell
      toolNumber="1"
      icon={tool.icon}
      title={tool.label}
      description={tool.description}
      helpContent={
        <p>
          Paste data in any supported format in the left panel. The tool detects the format
          automatically. Choose the target format in the center strip and click Convert. Use Swap to
          move output back to input.
        </p>
      }
    >
      <div
        className="grid min-h-[520px] grid-cols-1 md:grid-cols-[1fr_64px_1fr]"
      >
        {/* Input panel */}
        <div className="flex flex-col p-0">
          <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3 dark:border-white/[0.06]">
            <span className="text-label text-ink-tertiary">Input</span>
            <StatusBadge
              variant={detectedFormat ? "info" : "neutral"}
              label={detectedFormat ? `Detected: ${FORMAT_LABELS[detectedFormat]}` : "Auto-detect"}
            />
          </div>
          <textarea
            className="min-h-[460px] w-full flex-1 resize-none border-0 bg-transparent p-4 font-mono text-[13px] text-ink-primary placeholder:text-ink-tertiary focus:outline-none dark:bg-transparent"
            placeholder="Paste JSON, YAML, TOML, XML, or CSV here..."
            spellCheck={false}
            autoComplete="off"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <div className="border-t border-border-subtle px-4 py-2 dark:border-white/[0.06]">
            <span className="text-caption text-ink-tertiary">
              {charCount} chars · {lineCount} lines
            </span>
          </div>
        </div>

        {/* Control strip */}
        <div className="flex flex-col items-center justify-center gap-3 border-x border-border-subtle bg-surface-base py-6 dark:border-white/[0.06] dark:bg-surface-sunken">
          {detectedFormat != null && (
            <span className="text-[11px] font-medium text-ink-secondary">
              {FORMAT_LABELS[detectedFormat]}
            </span>
          )}
          <ArrowDown size={16} className="text-ink-tertiary" />
          <select
            value={toFormat}
            onChange={(e) => setToFormat(e.target.value as Format)}
            className="rounded-[6px] border border-border-default bg-surface-raised px-2 py-1.5 text-[12px] font-medium text-ink-primary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/30 dark:border-white/[0.1] dark:bg-surface-raised"
          >
            {FORMATS.map((f) => (
              <option key={f} value={f}>
                {FORMAT_LABELS[f]}
              </option>
            ))}
          </select>
          <ArrowDown size={16} className="text-ink-tertiary" />
          <button
            type="button"
            onClick={handleConvert}
            className="flex w-full flex-col items-center justify-center gap-0.5 rounded-[8px] bg-ink-primary px-2 py-2 text-white transition-all duration-200 hover:bg-[#333335] active:scale-[0.98] active:bg-[#1D1D1F]"
            title="Convert"
          >
            <Zap size={14} />
            <span className="text-[11px]">Convert</span>
          </button>
          <div className="w-8 border-t border-border-subtle" />
          <button
            type="button"
            onClick={handleSwap}
            className="rounded-[8px] p-2 text-ink-secondary transition-colors hover:bg-surface-raised hover:text-ink-primary dark:hover:bg-surface-sunken"
            title="Swap"
          >
            <ArrowLeftRight size={14} />
          </button>
        </div>

        {/* Output panel */}
        <div className="flex flex-col p-0">
          <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3 dark:border-white/[0.06]">
            <span className="text-label text-ink-tertiary">Output</span>
            <StatusBadge variant="info" label={FORMAT_LABELS[toFormat]} />
          </div>
          <div className="flex-1 min-h-[460px] overflow-hidden">
            {error != null ? (
              <div className="m-4 rounded-[10px] border-l-4 border-status-error bg-status-errorSubtle p-4">
                <p className="font-mono text-[13px] text-status-error">{error.message}</p>
                {error.line != null && (
                  <p className="text-caption text-ink-tertiary mt-1">Line {error.line}</p>
                )}
              </div>
            ) : output ? (
              <OutputBlock
                code={output}
                language={toFormat}
                maxHeight={460}
              />
            ) : (
              <div className="flex h-full items-center justify-center p-4">
                <p className="text-caption text-ink-tertiary">
                  Convert to see output
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </PageShell>
  );
}
