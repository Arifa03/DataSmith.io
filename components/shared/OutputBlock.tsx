"use client";

import { useState } from "react";
import { Copy, Check, Download } from "lucide-react";
import { ShikiHighlight } from "./ShikiHighlight";
import { cn } from "@/lib/utils";

interface OutputBlockProps {
  code: string;
  language: string;
  label?: string;
  filename?: string;
  maxHeight?: number;
  actions?: React.ReactNode;
}

export function OutputBlock({
  code,
  language,
  label,
  filename,
  maxHeight = 480,
  actions,
}: OutputBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename ?? "output.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="overflow-hidden rounded-[12px] bg-surface-inverse">
      <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="h-3 w-3 rounded-full bg-white/[0.12]" />
            <div className="h-3 w-3 rounded-full bg-white/[0.12]" />
            <div className="h-3 w-3 rounded-full bg-white/[0.12]" />
          </div>
          {label != null && (
            <span className="ml-2 font-mono text-[11px] text-ink-tertiary">{label}</span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {actions}
          <button
            type="button"
            onClick={handleCopy}
            className={cn(
              "flex items-center gap-1.5 rounded-[6px] px-2 py-1.5 text-[12px] transition-colors",
              "text-ink-tertiary hover:bg-white/10 hover:text-ink-inverse",
              copied && "text-status-success"
            )}
            aria-label="Copy"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? "Copied" : "Copy"}
          </button>
          {filename != null && (
            <button
              type="button"
              onClick={handleDownload}
              className="flex items-center gap-1.5 rounded-[6px] px-2 py-1.5 text-[12px] text-ink-tertiary transition-colors hover:bg-white/10 hover:text-ink-inverse"
              aria-label="Download"
            >
              <Download size={14} />
            </button>
          )}
        </div>
      </div>
      <div
        className="overflow-auto p-4 [&_.shiki-output]:min-w-0"
        style={{ maxHeight }}
        data-scrollbar="thin"
      >
        <ShikiHighlight code={code} language={language} />
      </div>
    </div>
  );
}
