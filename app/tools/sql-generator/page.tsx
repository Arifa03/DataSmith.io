"use client";

import { useState } from "react";
import { PageShell } from "@/components/shell/PageShell";
import { OutputBlock } from "@/components/shared/OutputBlock";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { TOOLS } from "@/lib/constants";
import {
  generateSql,
  DIALECT_LABELS,
  type Dialect,
  type QueryType,
  type SqlConfig,
} from "@/lib/tools/sql-generator";
import { HelpCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const QUERY_TYPES: QueryType[] = ["SELECT", "INSERT", "UPDATE", "DELETE", "JOIN", "AGGREGATE"];
const DIALECTS: Dialect[] = ["postgresql", "mysql", "sqlite", "bigquery", "snowflake"];

const defaultSchema = `CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);`;

export default function SqlGeneratorPage() {
  const tool = TOOLS[1];
  const [schemaText, setSchemaText] = useState(defaultSchema);
  const [config, setConfig] = useState<SqlConfig>({
    dialect: "postgresql",
    queryTypes: ["SELECT"],
    whereClauses: true,
    limitOffset: true,
    aliases: false,
    indexes: false,
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ query: string; complexity: string; explanation: string } | null>(null);
  const [mode, setMode] = useState<"text" | "visual">("text");

  const toggleQueryType = (qt: QueryType) => {
    setConfig((c) => ({
      ...c,
      queryTypes: c.queryTypes.includes(qt)
        ? c.queryTypes.filter((x) => x !== qt)
        : [...c.queryTypes, qt],
    }));
  };

  const handleGenerate = () => {
    setLoading(true);
    setTimeout(() => {
      const r = generateSql(schemaText, config);
      setResult({
        query: r.query,
        complexity: r.complexity,
        explanation: r.explanation,
      });
      setLoading(false);
    }, 300);
  };

  return (
    <PageShell
      toolNumber="2"
      icon={tool.icon}
      title={tool.label}
      description={tool.description}
      helpContent={
        <p>
          Enter your table schema in Text Mode (CREATE TABLE …) or use the Visual Builder. Choose
          dialect and which query types to include, then click Generate SQL.
        </p>
      }
    >
      <div className="flex flex-col">
        {/* Schema input */}
        <div className="border-b border-border-subtle p-6 dark:border-white/[0.06]">
          <div className="mb-4 flex gap-1 rounded-[8px] bg-surface-base p-1 w-fit dark:bg-surface-sunken">
            <button
              type="button"
              onClick={() => setMode("text")}
              className={cn(
                "rounded-[6px] px-3 py-1.5 text-[13px] font-medium transition-all",
                mode === "text"
                  ? "bg-surface-raised text-ink-primary shadow-xs dark:bg-surface-raised"
                  : "text-ink-tertiary hover:text-ink-secondary"
              )}
            >
              Text Mode
            </button>
            <button
              type="button"
              onClick={() => setMode("visual")}
              className={cn(
                "rounded-[6px] px-3 py-1.5 text-[13px] font-medium transition-all",
                mode === "visual"
                  ? "bg-surface-raised text-ink-primary shadow-xs dark:bg-surface-raised"
                  : "text-ink-tertiary hover:text-ink-secondary"
              )}
            >
              Visual Builder
            </button>
          </div>
          {mode === "text" ? (
            <textarea
              className="min-h-[180px] w-full resize-y rounded-[8px] border border-border-default bg-surface-raised p-4 font-mono text-[13px] text-ink-primary placeholder:text-ink-tertiary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 dark:border-white/[0.1] dark:bg-surface-raised"
              placeholder="CREATE TABLE users (&#10;  id UUID PRIMARY KEY,&#10;  email VARCHAR(255) UNIQUE NOT NULL,&#10;  created_at TIMESTAMPTZ DEFAULT NOW()&#10;);"
              value={schemaText}
              onChange={(e) => setSchemaText(e.target.value)}
            />
          ) : (
            <div className="min-h-[180px] rounded-[8px] border border-border-default bg-surface-base p-4 dark:border-white/[0.1] dark:bg-surface-sunken">
              <p className="text-caption text-ink-tertiary">Visual builder: use Text Mode for now.</p>
            </div>
          )}
        </div>

        {/* Config row */}
        <div className="flex flex-wrap items-center gap-4 border-b border-border-subtle bg-surface-base px-6 py-4 dark:border-white/[0.06] dark:bg-surface-sunken">
          <div className="flex items-center gap-2">
            <span className="text-label text-ink-tertiary">Dialect</span>
            <select
              value={config.dialect}
              onChange={(e) => setConfig((c) => ({ ...c, dialect: e.target.value as Dialect }))}
              className="rounded-[6px] border border-border-default bg-surface-raised px-2.5 py-1.5 text-[13px] text-ink-primary focus:border-accent focus:outline-none dark:border-white/[0.1] dark:bg-surface-raised"
            >
              {DIALECTS.map((d) => (
                <option key={d} value={d}>{DIALECT_LABELS[d]}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-label text-ink-tertiary">Include</span>
            <div className="flex flex-wrap gap-1">
              {QUERY_TYPES.map((qt) => (
                <button
                  key={qt}
                  type="button"
                  onClick={() => toggleQueryType(qt)}
                  className={cn(
                    "rounded-[6px] px-2.5 py-1 text-[12px] font-medium transition-all",
                    config.queryTypes.includes(qt)
                      ? "bg-ink-primary text-white dark:bg-ink-primary dark:text-ink-inverse"
                      : "border border-border-default bg-surface-raised text-ink-secondary dark:border-white/[0.1] dark:bg-surface-raised"
                  )}
                >
                  {qt}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-[13px] text-ink-secondary">
              <input
                type="checkbox"
                checked={config.whereClauses}
                onChange={(e) => setConfig((c) => ({ ...c, whereClauses: e.target.checked }))}
                className="rounded border-border-default"
              />
              WHERE clauses
            </label>
            <label className="flex items-center gap-2 text-[13px] text-ink-secondary">
              <input
                type="checkbox"
                checked={config.limitOffset}
                onChange={(e) => setConfig((c) => ({ ...c, limitOffset: e.target.checked }))}
                className="rounded border-border-default"
              />
              LIMIT/OFFSET
            </label>
            <label className="flex items-center gap-2 text-[13px] text-ink-secondary">
              <input
                type="checkbox"
                checked={config.aliases}
                onChange={(e) => setConfig((c) => ({ ...c, aliases: e.target.checked }))}
                className="rounded border-border-default"
              />
              Aliases
            </label>
            <label className="flex items-center gap-2 text-[13px] text-ink-secondary">
              <input
                type="checkbox"
                checked={config.indexes}
                onChange={(e) => setConfig((c) => ({ ...c, indexes: e.target.checked }))}
                className="rounded border-border-default"
              />
              Indexes
            </label>
          </div>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading}
            className="flex items-center rounded-[8px] bg-accent px-6 py-2.5 text-[14px] font-medium text-white shadow-sm transition-all hover:bg-accent-hover active:scale-[0.98] disabled:opacity-70"
          >
            {loading ? (
              <>
                <Loader2 size={14} className="mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              "Generate SQL"
            )}
          </button>
        </div>

        {/* Output */}
        <div className="p-6">
          <div className="mb-2 flex items-center gap-4">
            <span className="text-label text-ink-tertiary">Generated Query</span>
            {result != null && (
              <StatusBadge variant="info" label={`${result.complexity} Complexity`} />
            )}
          </div>
          {result != null ? (
            <>
              <OutputBlock code={result.query} language="sql" />
              <details className="mt-4 group">
                <summary className="flex cursor-pointer list-none items-center gap-2 text-[13px] text-ink-tertiary hover:text-ink-secondary">
                  <HelpCircle size={13} />
                  Explain this query in plain English
                </summary>
                <div className="mt-4 rounded-[12px] border-l-4 border-accent bg-surface-base pl-4 dark:bg-surface-sunken">
                  <p className="text-label text-accent">FOR NON-TECHNICAL USERS</p>
                  <p className="text-body mt-1 text-ink-secondary">{result.explanation}</p>
                </div>
              </details>
            </>
          ) : (
            <div className="rounded-[12px] border border-border-subtle bg-surface-sunken/50 py-12 text-center dark:border-white/[0.06]">
              <p className="text-caption text-ink-tertiary">Click Generate SQL to see output.</p>
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
}
