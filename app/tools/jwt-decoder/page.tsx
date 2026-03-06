"use client";

import { useState, useMemo } from "react";
import { PageShell } from "@/components/shell/PageShell";
import { OutputBlock } from "@/components/shared/OutputBlock";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { TOOLS } from "@/lib/constants";
import { decodeJwt, verifyJwt } from "@/lib/tools/jwt-decoder";
import { X, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

export default function JwtDecoderPage() {
  const tool = TOOLS[2];
  const [token, setToken] = useState("");
  const [secret, setSecret] = useState("");
  const [showSecret, setShowSecret] = useState(false);
  const [verified, setVerified] = useState<boolean | null>(null);

  const decoded = useMemo(() => decodeJwt(token), [token]);

  const segments = useMemo(() => {
    const parts = token.trim().split(".");
    if (parts.length !== 3) return null;
    return [
      { text: parts[0], color: "#FF6B6B" },
      { text: ".", color: "var(--ink-tertiary)", opacity: 0.5 },
      { text: parts[1], color: "#30B8A0" },
      { text: ".", color: "var(--ink-tertiary)", opacity: 0.5 },
      { text: parts[2], color: "#5B9CF6" },
    ];
  }, [token]);

  const handleVerify = async () => {
    if (!secret || !token.trim()) {
      setVerified(null);
      return;
    }
    const result = await verifyJwt(token, secret);
    setVerified(result.verified);
  };

  const now = Date.now() / 1000;
  const iat = decoded?.payload.iat ?? 0;
  const exp = decoded?.payload.exp ?? 0;
  const total = exp > iat ? exp - iat : 1;
  const used = exp > iat ? Math.min(Math.max(now - iat, 0), total) : 0;
  const pct = total > 0 ? (used / total) * 100 : 0;

  return (
    <PageShell
      toolNumber="3"
      icon={tool.icon}
      title={tool.label}
      description={tool.description}
      helpContent={
        <p>
          Paste a JWT token to decode header, payload, and signature. Optionally enter the secret to
          verify the signature. Expiry and standard claims are shown with human-readable labels.
        </p>
      }
    >
      <div className="flex flex-col">
        {/* Token input */}
        <div className="border-b border-border-subtle p-6 dark:border-white/[0.06]">
          <label className="text-label text-ink-tertiary mb-2 block">Token</label>
          <div className="relative">
            {segments != null && (
              <pre
                className="pointer-events-none absolute left-3 top-3 right-3 bottom-3 overflow-auto whitespace-pre-wrap break-all font-mono text-[13px] leading-relaxed"
                aria-hidden
              >
                {segments.map((s, i) => (
                  <span
                    key={i}
                    style={{
                      color: s.color,
                      opacity: s.opacity ?? 1,
                    }}
                  >
                    {s.text}
                  </span>
                ))}
              </pre>
            )}
            <textarea
              className="relative min-h-[80px] w-full resize-none rounded-[8px] border border-border-default bg-surface-raised p-3 font-mono text-[13px] text-transparent caret-ink-primary selection:bg-accent/20 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 dark:border-white/[0.1] dark:bg-surface-raised"
              placeholder="Paste JWT token here..."
              value={token}
              onChange={(e) => {
                setToken(e.target.value);
                setVerified(null);
              }}
              spellCheck={false}
            />
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-caption text-ink-tertiary">
              Decoded automatically as you type
            </span>
            <button
              type="button"
              onClick={() => {
                setToken("");
                setSecret("");
                setVerified(null);
              }}
              className="rounded-[6px] p-1.5 text-ink-tertiary hover:bg-surface-base hover:text-ink-secondary"
              aria-label="Clear"
            >
              <X size={14} />
            </button>
          </div>
        </div>

        {/* Three panels */}
        <div className="grid grid-cols-3 divide-x divide-border-subtle dark:divide-white/[0.06]">
          {/* Header */}
          <div className="border-t-2 border-[#FF6B6B] p-5">
            <div className="mb-2 flex items-center gap-2">
              <span className="text-title text-ink-primary">Header</span>
              {decoded != null && (
                <>
                  {decoded.header.alg != null && (
                    <span className="rounded bg-surface-sunken px-2 py-0.5 font-mono text-[11px] dark:bg-surface-sunken">
                      {decoded.header.alg}
                    </span>
                  )}
                  {decoded.header.typ != null && (
                    <span className="rounded bg-surface-sunken px-2 py-0.5 font-mono text-[11px] dark:bg-surface-sunken">
                      {decoded.header.typ}
                    </span>
                  )}
                </>
              )}
            </div>
            {decoded != null ? (
              <OutputBlock
                code={JSON.stringify(decoded.header, null, 2)}
                language="json"
                maxHeight={200}
              />
            ) : (
              <p className="text-caption text-ink-tertiary">Paste a token to decode.</p>
            )}
          </div>

          {/* Payload */}
          <div className="border-t-2 border-[#30B8A0] p-5">
            <span className="text-title text-ink-primary block mb-2">Payload</span>
            {decoded != null && (
              <>
                <StatusBadge
                  variant={
                    decoded.expiryStatus === "valid"
                      ? "success"
                      : decoded.expiryStatus === "expired"
                        ? "error"
                        : "neutral"
                  }
                  label={decoded.expiryLabel}
                  className="mb-3 block w-fit"
                />
                <OutputBlock
                  code={JSON.stringify(decoded.payload, null, 2)}
                  language="json"
                  maxHeight={160}
                />
                {decoded.claimRows.length > 0 && (
                  <table className="mt-3 w-full text-[12px]">
                    <tbody>
                      {decoded.claimRows.map((row) => (
                        <tr key={row.key}>
                          <td className="py-0.5 font-mono text-ink-tertiary">{row.key}</td>
                          <td className="py-0.5 text-ink-secondary">{row.label}</td>
                          <td className="py-0.5 text-ink-primary">{row.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </>
            )}
            {decoded == null && (
              <p className="text-caption text-ink-tertiary">Paste a token to decode.</p>
            )}
          </div>

          {/* Signature */}
          <div className="border-t-2 border-[#5B9CF6] p-5">
            <span className="text-title text-ink-primary block mb-2">Signature</span>
            {decoded != null && (
              <>
                <p className="text-body text-ink-secondary mb-3">
                  Signed with {decoded.algorithm}
                </p>
                <label className="text-label text-ink-tertiary mb-1 block">
                  Enter secret key to verify
                </label>
                <div className="relative mb-2">
                  <input
                    type={showSecret ? "text" : "password"}
                    value={secret}
                    onChange={(e) => {
                      setSecret(e.target.value);
                      setVerified(null);
                    }}
                    className="w-full rounded-[8px] border border-border-default bg-surface-raised py-2 px-3 font-mono text-[13px] text-ink-primary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 dark:border-white/[0.1] dark:bg-surface-raised"
                    placeholder="Secret"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSecret(!showSecret)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-tertiary hover:text-ink-secondary"
                  >
                    {showSecret ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleVerify}
                  className="mb-2 rounded-[8px] bg-surface-sunken px-3 py-1.5 text-[12px] font-medium text-ink-primary hover:bg-border-default dark:bg-surface-sunken"
                >
                  Verify
                </button>
                {verified === true && (
                  <StatusBadge variant="success" label="✓ Signature Valid" className="block mb-2" />
                )}
                {verified === false && (
                  <StatusBadge variant="error" label="✗ Signature Invalid" className="block mb-2" />
                )}
                {verified === null && secret === "" && (
                  <StatusBadge variant="neutral" label="Enter key to verify" className="block mb-2" />
                )}
                <p className="font-mono text-[11px] text-ink-tertiary break-all">
                  {decoded.rawSignature.length > 24
                    ? `${decoded.rawSignature.slice(0, 12)}...${decoded.rawSignature.slice(-12)}`
                    : decoded.rawSignature}
                </p>
              </>
            )}
            {decoded == null && (
              <p className="text-caption text-ink-tertiary">Paste a token to decode.</p>
            )}
          </div>
        </div>

        {/* Timeline */}
        {decoded != null && (decoded.payload.iat != null || decoded.payload.exp != null) && (
          <div className="border-t border-border-subtle bg-surface-base px-6 py-4 dark:border-white/[0.06] dark:bg-surface-sunken">
            <span className="text-label text-ink-tertiary mb-3 block">Token Lifecycle</span>
            <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-border-subtle">
              <div
                className="h-full rounded-full bg-gradient-to-r from-status-success to-accent transition-all"
                style={{ width: `${Math.min(pct, 100)}%` }}
              />
            </div>
            <div className="mt-2 flex justify-between text-caption text-ink-tertiary">
              {decoded.payload.iat != null && (
                <span>
                  {new Date(decoded.payload.iat * 1000).toLocaleString()}
                </span>
              )}
              <span>Now</span>
              {decoded.payload.exp != null && (
                <span>
                  {new Date(decoded.payload.exp * 1000).toLocaleString()}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </PageShell>
  );
}
