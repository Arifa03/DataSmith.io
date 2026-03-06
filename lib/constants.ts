import type { LucideIcon } from "lucide-react";
import {
  ArrowLeftRight,
  Database,
  Key,
  GitCompare,
  Eraser,
} from "lucide-react";

export type ToolId =
  | "converter"
  | "sql"
  | "jwt"
  | "diff"
  | "scrubber";

export interface Tool {
  id: ToolId;
  label: string;
  description: string;
  icon: LucideIcon;
  route: string;
  shortcut: string;
}

export const TOOLS: Tool[] = [
  {
    id: "converter",
    label: "Format Converter",
    description:
      "Convert between JSON, YAML, TOML, XML, and CSV instantly. Paste any format and the tool detects it automatically.",
    icon: ArrowLeftRight,
    route: "/tools/converter",
    shortcut: "⌘1",
  },
  {
    id: "sql",
    label: "SQL Generator",
    description:
      "Describe your schema and configure query options. Generates production-ready SQL across five dialects.",
    icon: Database,
    route: "/tools/sql-generator",
    shortcut: "⌘2",
  },
  {
    id: "jwt",
    label: "JWT Decoder",
    description:
      "Decode and inspect JWT tokens instantly. Verify signatures, check expiry, and understand every claim — no guesswork.",
    icon: Key,
    route: "/tools/jwt-decoder",
    shortcut: "⌘3",
  },
  {
    id: "diff",
    label: "Diff Checker",
    description:
      "Compare two versions of JSON, SQL, or any code side-by-side. Highlights every addition, removal, and change instantly.",
    icon: GitCompare,
    route: "/tools/diff-checker",
    shortcut: "⌘4",
  },
  {
    id: "scrubber",
    label: "Data Scrubber",
    description:
      "Remove or replace PII from JSON, CSV, and SQL dumps before sharing or storing. 9 field types detected automatically.",
    icon: Eraser,
    route: "/tools/data-scrubber",
    shortcut: "⌘5",
  },
];

export function getToolByRoute(route: string): Tool | undefined {
  return TOOLS.find((t) => t.route === route);
}

export function getToolById(id: ToolId): Tool | undefined {
  return TOOLS.find((t) => t.id === id);
}
