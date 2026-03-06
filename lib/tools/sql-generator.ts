export type Dialect = "postgresql" | "mysql" | "sqlite" | "bigquery" | "snowflake";

export type QueryType = "SELECT" | "INSERT" | "UPDATE" | "DELETE" | "JOIN" | "AGGREGATE";

export interface SqlConfig {
  dialect: Dialect;
  queryTypes: QueryType[];
  whereClauses: boolean;
  limitOffset: boolean;
  aliases: boolean;
  indexes: boolean;
}

export interface ColumnDef {
  name: string;
  type: string;
  primaryKey?: boolean;
  unique?: boolean;
  notNull?: boolean;
  default?: string;
}

export interface TableDef {
  name: string;
  columns: ColumnDef[];
}

export interface SqlResult {
  query: string;
  complexity: "Low" | "Moderate" | "High";
  explanation: string;
}

const DIALECT_LABELS: Record<Dialect, string> = {
  postgresql: "PostgreSQL",
  mysql: "MySQL",
  sqlite: "SQLite",
  bigquery: "BigQuery",
  snowflake: "Snowflake",
};

function parseCreateTable(text: string): TableDef[] {
  const tables: TableDef[] = [];
  const createRegex = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:`?(\w+)`?\.)?`?(\w+)`?\s*\(([\s\S]*?)\)\s*;?/gi;
  let m: RegExpExecArray | null;
  while ((m = createRegex.exec(text)) !== null) {
    const schema = m[1];
    const tableName = (schema ? `${schema}.${m[2]}` : m[2]).replace(/\.$/, "");
    const body = m[3];
    const columns: ColumnDef[] = [];
    const lineRegex = /^\s*`?(\w+)`?\s+(\w+(?:\([^)]*\))?)\s*(.*)$/gm;
    let lineM: RegExpExecArray | null;
    while ((lineM = lineRegex.exec(body)) !== null) {
      const colName = lineM[1];
      const colType = lineM[2].toUpperCase();
      const constraints = (lineM[3] ?? "").toUpperCase();
      columns.push({
        name: colName,
        type: colType,
        primaryKey: constraints.includes("PRIMARY KEY"),
        unique: constraints.includes("UNIQUE"),
        notNull: constraints.includes("NOT NULL"),
        default: constraints.match(/DEFAULT\s+(\S+)/)?.[1],
      });
    }
    if (columns.length > 0) {
      tables.push({ name: tableName, columns });
    }
  }
  if (tables.length === 0) {
    tables.push({ name: "users", columns: [{ name: "id", type: "INT", primaryKey: true }, { name: "name", type: "VARCHAR(255)" }] });
  }
  return tables;
}

function quoteIdent(dialect: Dialect, name: string): string {
  switch (dialect) {
    case "mysql":
      return "`" + name + "`";
    case "bigquery":
    case "snowflake":
      return "`" + name + "`";
    default:
      return '"' + name + '"';
  }
}

export function generateSql(schemaText: string, config: SqlConfig): SqlResult {
  const tables = parseCreateTable(schemaText);
  const parts: string[] = [];
  let joinCount = 0;
  let hasAggregate = false;

  const table = tables[0];
  const tableName = table.name;
  const q = (s: string) => quoteIdent(config.dialect, s);
  const cols = table.columns.map((c) => q(c.name));

  if (config.queryTypes.includes("SELECT")) {
    let sel = `SELECT ${config.aliases ? `${q(tableName)}.*` : cols.join(", ")} FROM ${q(tableName)}`;
    if (config.queryTypes.includes("JOIN") && tables.length > 1) {
      joinCount++;
      const t2 = tables[1];
      sel += ` JOIN ${q(t2.name)} ON ${q(tableName)}.${q(table.columns[0]?.name ?? "id")} = ${q(t2.name)}.${q(t2.columns[0]?.name ?? "id")}`;
    }
    if (config.whereClauses) {
      sel += ` WHERE ${q(table.columns[0]?.name ?? "id")} = 1`;
    }
    if (config.limitOffset) {
      if (config.dialect === "mysql") sel += " LIMIT 10 OFFSET 0";
      else sel += " LIMIT 10 OFFSET 0";
    }
    parts.push(sel + ";");
  }

  if (config.queryTypes.includes("INSERT")) {
    parts.push(
      `INSERT INTO ${q(tableName)} (${cols.join(", ")}) VALUES (${cols.map(() => "?").join(", ")});`
    );
  }

  if (config.queryTypes.includes("UPDATE")) {
    const setClause = table.columns
      .filter((c) => !c.primaryKey)
      .slice(0, 2)
      .map((c) => `${q(c.name)} = ?`)
      .join(", ");
    parts.push(
      `UPDATE ${q(tableName)} SET ${setClause}${config.whereClauses ? ` WHERE ${q(table.columns[0]?.name ?? "id")} = ?` : ""};`
    );
  }

  if (config.queryTypes.includes("DELETE")) {
    parts.push(
      `DELETE FROM ${q(tableName)}${config.whereClauses ? ` WHERE ${q(table.columns[0]?.name ?? "id")} = ?` : ""};`
    );
  }

  if (config.queryTypes.includes("AGGREGATE")) {
    hasAggregate = true;
    parts.push(`SELECT COUNT(*) AS count FROM ${q(tableName)};`);
  }

  const query = parts.join("\n\n") || `-- No query types selected\nSELECT 1;`;

  let complexity: SqlResult["complexity"] = "Low";
  if (joinCount > 0 || hasAggregate) complexity = "Moderate";
  if (joinCount > 1) complexity = "High";

  const explanationParts: string[] = [];
  if (config.queryTypes.includes("SELECT"))
    explanationParts.push("Selects columns from the table.");
  if (config.whereClauses)
    explanationParts.push("Filters rows using WHERE conditions.");
  if (config.queryTypes.includes("INSERT"))
    explanationParts.push("Inserts a new row with the given values.");
  if (config.queryTypes.includes("UPDATE"))
    explanationParts.push("Updates existing rows that match the condition.");
  if (config.queryTypes.includes("DELETE"))
    explanationParts.push("Removes rows that match the condition.");
  if (config.queryTypes.includes("AGGREGATE"))
    explanationParts.push("Counts the number of rows.");
  const explanation =
    explanationParts.length > 0
      ? explanationParts.join(" ")
      : "Configure options and click Generate SQL.";

  return { query, complexity, explanation };
}

export { DIALECT_LABELS };
