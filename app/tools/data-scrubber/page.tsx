"use client";

import { useState, useMemo } from "react";
import { PageShell } from "@/components/shell/PageShell";
import { OutputBlock } from "@/components/shared/OutputBlock";
import { EmptyState } from "@/components/shared/EmptyState";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { TOOLS } from "@/lib/constants";
import {
  detectPii,
  detectFormat,
  scrubText,
  DEFAULT_RULES,
  PII_TYPE_LABELS,
  type PiiType,
  type PiiRule,
  type Strategy,
} from "@/lib/tools/data-scrubber";
import { AtSign, Phone, IdCard, CreditCard, MapPin, User, Calendar, Hash, Globe, Eraser, Loader2, Plus } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const PII_ICONS: Record<PiiType, LucideIcon> = {
  email: AtSign,
  phone: Phone,
  ssn: IdCard,
  creditCard: CreditCard,
  address: MapPin,
  fullName: User,
  dob: Calendar,
  apiKey: Hash,
  ip: Globe,
};

const STRATEGY_OPTIONS: Record<PiiType, { value: Strategy; label: string }[]> = {
  email: [
    { value: "fake", label: "Fake email" },
    { value: "redact", label: "[REDACTED]" },
    { value: "random", label: "Random string" },
  ],
  phone: [
    { value: "placeholder", label: "1-555-XXX-XXXX" },
    { value: "redact", label: "[PHONE]" },
    { value: "random", label: "Random digits" },
  ],
  ssn: [
    { value: "placeholder", label: "XXX-XX-XXXX" },
    { value: "redact", label: "[SSN REDACTED]" },
  ],
  creditCard: [
    { value: "placeholder", label: "4111-XXXX-XXXX-1111" },
    { value: "redact", label: "[CARD REDACTED]" },
  ],
  address: [
    { value: "placeholder", label: "123 Example St" },
    { value: "redact", label: "[ADDRESS]" },
    { value: "fake", label: "Faker address" },
  ],
  fullName: [
    { value: "fake", label: "John Doe" },
    { value: "redact", label: "[NAME]" },
    { value: "random", label: "Random Faker name" },
  ],
  dob: [
    { value: "placeholder", label: "Shift ±1–365 days" },
    { value: "redact", label: "[DOB]" },
    { value: "fake", label: "01/01/1900" },
  ],
  apiKey: [
    { value: "redact", label: "[API_KEY]" },
    { value: "placeholder", label: "sk-xxxx...xxxx" },
  ],
  ip: [
    { value: "placeholder", label: "0.0.0.0" },
    { value: "redact", label: "[IP REDACTED]" },
    { value: "random", label: "Random RFC1918" },
  ],
};

const PII_TYPES: PiiType[] = [
  "email",
  "phone",
  "ssn",
  "creditCard",
  "address",
  "fullName",
  "dob",
  "apiKey",
  "ip",
];

export default function DataScrubberPage() {
  const tool = TOOLS[4];
  const [input, setInput] = useState("");
  const [rules, setRules] = useState<Record<PiiType, PiiRule>>(DEFAULT_RULES);
  const [result, setResult] = useState<{
    output: string;
    format: string;
    valuesReplaced: number;
    fieldTypesUsed: number;
    durationMs: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [showDiff, setShowDiff] = useState(false);
  const [scanned, setScanned] = useState(false);

  const detectedTypes = useMemo(() => (scanned ? detectPii(input) : []), [input, scanned]);
  const inputFormat = useMemo(() => detectFormat(input), [input]);
  const activeCount = PII_TYPES.filter((t) => rules[t].enabled).length;

  const handleScan = () => setScanned(true);
  const handleScrub = () => {
    setLoading(true);
    setTimeout(() => {
      const r = scrubText(input, rules);
      setResult({
        output: r.output,
        format: r.format,
        valuesReplaced: r.valuesReplaced,
        fieldTypesUsed: r.fieldTypesUsed,
        durationMs: r.durationMs,
      });
      setLoading(false);
    }, 200);
  };

  const toggleRule = (type: PiiType) => {
    setRules((prev) => ({
      ...prev,
      [type]: { ...prev[type], enabled: !prev[type].enabled },
    }));
  };
  const setStrategy = (type: PiiType, strategy: Strategy) => {
    setRules((prev) => ({
      ...prev,
      [type]: { ...prev[type], strategy },
    }));
  };

  return (
    <PageShell
      toolNumber="5"
      icon={tool.icon}
      title={tool.label}
      description={tool.description}
      helpContent={
        <p>
          Paste JSON, CSV, or SQL containing sensitive data. Click Auto-detect PII to scan, then
          enable/disable each field type and choose a replacement strategy. Click Scrub Data to
          generate the scrubbed output.
        </p>
      }
    >
      <div className="grid min-h-[600px] grid-cols-1 lg:grid-cols-[1fr_300px_1fr]">
        {/* Left: Input */}
        <div className="flex flex-col border-r border-border-subtle dark:border-white/[0.06]">
          <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3 dark:border-white/[0.06]">
            <span className="text-label text-ink-tertiary">Input Data</span>
            <button
              type="button"
              onClick={handleScan}
              className="rounded-[8px] bg-ink-primary px-3 py-1.5 text-[13px] font-medium text-white hover:bg-[#333335] active:scale-[0.98] dark:bg-ink-primary dark:text-ink-inverse"
            >
              Auto-detect PII
            </button>
          </div>
          <textarea
            className="flex-1 resize-none border-0 bg-transparent p-4 font-mono text-[13px] text-ink-primary placeholder:text-ink-tertiary focus:outline-none"
            placeholder={`Paste JSON, CSV, or SQL containing sensitive data...\nExample:\n{\n  "name": "Sarah Connor",\n  "email": "sarah@cyberdyne.com",\n  "ssn": "123-45-6789"\n}`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
          />
          <div className="border-t border-border-subtle px-4 py-2 dark:border-white/[0.06]">
            <StatusBadge variant="info" label={`Format: ${inputFormat.toUpperCase()}`} />
          </div>
        </div>

        {/* Center: Detection sidebar */}
        <div className="flex flex-col border-r border-border-subtle bg-surface-base dark:border-white/[0.06] dark:bg-surface-sunken">
          <div className="border-b border-border-subtle px-4 py-3 dark:border-white/[0.06]">
            <h3 className="text-title text-ink-primary">Detected PII</h3>
            <StatusBadge
              variant="warning"
              label={`${detectedTypes.length} field types`}
              className="mt-1"
            />
          </div>
          <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-3">
            {PII_TYPES.map((type) => {
              const rule = rules[type];
              const Icon = PII_ICONS[type];
              const strategies = STRATEGY_OPTIONS[type];
              return (
                <div
                  key={type}
                  className={cn(
                    "rounded-[10px] border border-border-subtle bg-surface-raised p-3 dark:border-white/[0.06] dark:bg-surface-raised",
                    !rule.enabled && "opacity-50"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={rule.enabled}
                      onChange={() => toggleRule(type)}
                      className="rounded"
                    />
                    <Icon size={14} className="text-ink-tertiary" />
                    <span className="text-[13px] font-medium text-ink-primary">
                      {PII_TYPE_LABELS[type]}
                    </span>
                  </div>
                  <div className="mt-2 pl-6">
                    <select
                      value={rule.strategy}
                      onChange={(e) => setStrategy(type, e.target.value as Strategy)}
                      disabled={!rule.enabled}
                      className="w-full rounded-[6px] border border-border-default bg-surface-base px-2 py-1 text-[12px] text-ink-primary focus:outline-none dark:border-white/[0.1] dark:bg-surface-sunken"
                    >
                      {strategies.map((s) => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              );
            })}
            <button
              type="button"
              className="flex items-center gap-2 rounded-[8px] px-3 py-2 text-[13px] text-ink-tertiary hover:bg-surface-raised hover:text-ink-secondary dark:hover:bg-surface-raised"
            >
              <Plus size={14} />
              Add custom pattern
            </button>
          </div>
          <div className="border-t border-border-subtle px-3 py-3 dark:border-white/[0.06]">
            <p className="text-caption text-ink-secondary mb-2">
              {activeCount} of 9 field types active
            </p>
            <button
              type="button"
              onClick={handleScrub}
              disabled={loading}
              className="flex w-full items-center justify-center rounded-[8px] bg-ink-primary py-2.5 text-[14px] font-medium text-white hover:bg-[#333335] active:scale-[0.98] disabled:opacity-70 dark:bg-ink-primary dark:text-ink-inverse"
            >
              {loading ? (
                <>
                  <Loader2 size={14} className="mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                "Scrub Data →"
              )}
            </button>
          </div>
        </div>

        {/* Right: Output */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3 dark:border-white/[0.06]">
            <span className="text-label text-ink-tertiary">Scrubbed Output</span>
            {result != null && (
              <button
                type="button"
                onClick={() => setShowDiff(!showDiff)}
                className="text-[13px] text-ink-tertiary hover:text-ink-secondary"
              >
                Show diff ⇄
              </button>
            )}
          </div>
          <div className="flex-1 overflow-auto">
            {result == null ? (
              <EmptyState
                icon={Eraser}
                title="Scrubbed output appears here"
                description="Paste data on the left and click Scrub Data"
              />
            ) : showDiff ? (
              <div className="p-4 font-mono text-[13px] text-ink-secondary">
                Diff view: compare original vs scrubbed (simplified).
              </div>
            ) : (
              <OutputBlock
                code={result.output}
                language={result.format === "json" ? "json" : "plaintext"}
                maxHeight={500}
              />
            )}
          </div>
          {result != null && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle bg-surface-base px-4 py-3 dark:border-white/[0.06] dark:bg-surface-sunken">
              <span className="text-caption text-ink-tertiary">
                {result.valuesReplaced} values replaced across {result.fieldTypesUsed} field types in{" "}
                {result.durationMs}ms
              </span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => navigator.clipboard.writeText(result.output)}
                  className="rounded-[6px] px-2 py-1.5 text-[12px] text-ink-secondary hover:bg-surface-raised hover:text-ink-primary dark:hover:bg-surface-sunken"
                >
                  Copy
                </button>
                <button
                  type="button"
                  className="rounded-[6px] px-2 py-1.5 text-[12px] text-ink-secondary hover:bg-surface-raised hover:text-ink-primary dark:hover:bg-surface-sunken"
                >
                  Download JSON
                </button>
                <button
                  type="button"
                  className="rounded-[6px] px-2 py-1.5 text-[12px] text-ink-secondary hover:bg-surface-raised hover:text-ink-primary dark:hover:bg-surface-sunken"
                >
                  Download CSV
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
}
