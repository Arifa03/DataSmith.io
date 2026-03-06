import yaml from "js-yaml";
import * as TOML from "@iarna/toml";
import { XMLParser, XMLBuilder } from "fast-xml-parser";

export type Format = "json" | "yaml" | "toml" | "xml" | "csv";

export interface ConversionResult {
  output: string;
  format: Format;
}

export class ConversionError extends Error {
  constructor(
    message: string,
    public line?: number
  ) {
    super(message);
    this.name = "ConversionError";
  }
}

function trimInput(input: string): string {
  return input.trim();
}

export function detectFormat(input: string): Format | null {
  const trimmed = trimInput(input);
  if (!trimmed) return null;

  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    try {
      JSON.parse(trimmed);
      return "json";
    } catch {
      // might be YAML or invalid
    }
  }

  if (trimmed.startsWith("<")) {
    try {
      const p = new XMLParser();
      p.parse(trimmed);
      return "xml";
    } catch {
      return "xml";
    }
  }

  if (/^[a-zA-Z_][a-zA-Z0-9_]*\s*=/.test(trimmed) || trimmed.includes("[[")) {
    try {
      TOML.parse(trimmed);
      return "toml";
    } catch {
      return "toml";
    }
  }

  if (trimmed.includes(",") || trimmed.includes("\t")) {
    const lines = trimmed.split(/\r?\n/).filter(Boolean);
    if (lines.length >= 1 && lines.some((l) => l.includes(",") || l.includes("\t")))
      return "csv";
  }

  try {
    yaml.load(trimmed);
    return "yaml";
  } catch {
    // not yaml
  }

  try {
    JSON.parse(trimmed);
    return "json";
  } catch {
    // continue
  }

  return null;
}

function parseToObject(input: string, from: Format): unknown {
  const trimmed = trimInput(input);
  if (!trimmed) throw new ConversionError("Empty input");

  switch (from) {
    case "json": {
      try {
        return JSON.parse(trimmed);
      } catch (e) {
        const err = e as Error & { lineNumber?: number };
        throw new ConversionError(
          err.message ?? "Invalid JSON",
          err.lineNumber
        );
      }
    }
    case "yaml": {
      try {
        return yaml.load(trimmed) as unknown;
      } catch (e) {
        const err = e as Error & { mark?: { line?: number } };
        throw new ConversionError(
          err.message ?? "Invalid YAML",
          err.mark?.line != null ? err.mark.line + 1 : undefined
        );
      }
    }
    case "toml": {
      try {
        return TOML.parse(trimmed);
      } catch (e) {
        const err = e as Error & { line?: number };
        throw new ConversionError(
          err.message ?? "Invalid TOML",
          err.line
        );
      }
    }
    case "xml": {
      try {
        const p = new XMLParser();
        const out = p.parse(trimmed);
        if (out === undefined) throw new Error("Invalid XML");
        return out;
      } catch (e) {
        throw new ConversionError(
          (e as Error).message ?? "Invalid XML"
        );
      }
    }
    case "csv": {
      const lines = trimmed.split(/\r?\n/).filter(Boolean);
      const rows = lines.map((line) => {
        const result: string[] = [];
        let current = "";
        let inQuotes = false;
        for (let i = 0; i < line.length; i++) {
          const c = line[i];
          if (c === '"') {
            inQuotes = !inQuotes;
          } else if ((c === "," || c === "\t") && !inQuotes) {
            result.push(current.trim());
            current = "";
          } else {
            current += c;
          }
        }
        result.push(current.trim());
        return result;
      });
      return rows;
    }
    default:
      throw new ConversionError(`Unsupported format: ${from}`);
  }
}

function stringifyFromObject(obj: unknown, to: Format): string {
  switch (to) {
    case "json":
      return JSON.stringify(obj, null, 2);
    case "yaml": {
      return yaml.dump(obj, { lineWidth: -1 });
    }
    case "toml": {
      return TOML.stringify(obj as Parameters<typeof TOML.stringify>[0]);
    }
    case "xml": {
      const b = new XMLBuilder({ ignoreAttributes: false });
      const wrapped = { root: obj };
      return b.build(wrapped);
    }
    case "csv": {
      const rows = obj as string[][];
      return rows
        .map((row) =>
          row
            .map((cell) => {
              const s = String(cell);
              if (s.includes(",") || s.includes('"') || s.includes("\n"))
                return `"${s.replace(/"/g, '""')}"`;
              return s;
            })
            .join(",")
        )
        .join("\n");
    }
    default:
      throw new ConversionError(`Unsupported format: ${to}`);
  }
}

export function convert(
  input: string,
  from: Format,
  to: Format
): ConversionResult {
  const obj = parseToObject(input, from);
  const output = stringifyFromObject(obj, to);
  return { output, format: to };
}
