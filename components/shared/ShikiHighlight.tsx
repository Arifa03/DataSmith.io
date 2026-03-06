"use client";

import { useState, useEffect } from "react";
import { createHighlighter } from "shiki";

const LANGS = ["json", "sql", "yaml", "javascript", "typescript", "xml", "plaintext"] as const;

export function ShikiHighlight({
  code,
  language,
}: {
  code: string;
  language: string;
}) {
  const [html, setHtml] = useState<string>("");
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const lang = LANGS.includes(language as (typeof LANGS)[number]) ? language : "plaintext";
    createHighlighter({
      themes: ["github-dark"],
      langs: [...LANGS],
    })
      .then((highlighter) => {
        if (cancelled) return;
        const out = highlighter.codeToHtml(code, {
          lang: lang as (typeof LANGS)[number],
          theme: "github-dark",
        });
        setHtml(out);
      })
      .catch(() => setError(true));
    return () => {
      cancelled = true;
    };
  }, [code, language]);

  if (error) {
    return (
      <pre className="p-4 font-mono text-[13px] leading-[1.6] text-ink-code">
        <code>{code}</code>
      </pre>
    );
  }
  if (!html) {
    return (
      <pre className="p-4 font-mono text-[13px] leading-[1.6] text-ink-tertiary">
        <code>{code}</code>
      </pre>
    );
  }
  return (
    <div
      className="shiki-output p-4 text-[13px] leading-[1.6] [&_pre]:m-0 [&_pre]:bg-transparent [&_pre]:p-0 [&_pre]:font-mono [&_code]:block [&_code]:min-w-0"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
