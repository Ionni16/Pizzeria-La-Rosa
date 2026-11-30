// lib/api/db.ts
// Client minimale per POST /api/admin/db (whitelist di tabelle/colonne lato server).
// Espone un sottoinsieme dell'interfaccia "from().select().eq()..." usata dalle pagine admin.
import { API_BASE } from "./config";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Row = any; // come supabase-js senza tipi generati
export type DbError = { message: string };
export type DbResult<T> = { data: T; error: DbError | null };

type FilterOp = "eq" | "neq" | "lt" | "gt" | "lte" | "gte";
type Op = "select" | "insert" | "update" | "delete";
type Mode = "many" | "single" | "maybe";

function parseColumns(cols?: string): string[] | undefined {
  if (!cols || cols.trim() === "*") return undefined;
  return cols.split(",").map((c) => c.trim()).filter(Boolean);
}

export class AdminQuery<T = Row[]> implements PromiseLike<DbResult<T>> {
  private op: Op = "select";
  private columns?: string[];
  private returning?: string[];
  private filters: { col: string; op: FilterOp; value: unknown }[] = [];
  private orderBy: { col: string; asc: boolean }[] = [];
  private limitN?: number;
  private values?: Row | Row[];
  private mode: Mode = "many";

  constructor(private token: string, private table: string) {}

  select(cols?: string) {
    if (this.op === "select") this.columns = parseColumns(cols);
    else this.returning = parseColumns(cols) ?? [];
    return this;
  }
  insert(values: Row | Row[]) {
    this.op = "insert";
    this.values = values;
    return this;
  }
  update(values: Row) {
    this.op = "update";
    this.values = values;
    return this;
  }
  delete() {
    this.op = "delete";
    return this;
  }
  private filter(col: string, op: FilterOp, value: unknown) {
    this.filters.push({ col, op, value });
    return this;
  }
  eq(col: string, value: unknown) { return this.filter(col, "eq", value); }
  neq(col: string, value: unknown) { return this.filter(col, "neq", value); }
  lt(col: string, value: unknown) { return this.filter(col, "lt", value); }
  gt(col: string, value: unknown) { return this.filter(col, "gt", value); }
  lte(col: string, value: unknown) { return this.filter(col, "lte", value); }
  gte(col: string, value: unknown) { return this.filter(col, "gte", value); }
  order(col: string, opts?: { ascending?: boolean }) {
    this.orderBy.push({ col, asc: opts?.ascending !== false });
    return this;
  }
  limit(n: number) {
    this.limitN = n;
    return this;
  }
  single<R = Row>() {
    this.mode = "single";
    return this as unknown as AdminQuery<R>;
  }
  maybeSingle<R = Row>() {
    this.mode = "maybe";
    return this as unknown as AdminQuery<R | null>;
  }
  returns<R>() {
    return this as unknown as AdminQuery<R>;
  }

  private async execute(): Promise<DbResult<T>> {
    const body = {
      table: this.table,
      op: this.op,
      columns: this.columns,
      returning: this.op === "select" ? undefined : this.returning,
      filters: this.filters,
      order: this.orderBy,
      limit: this.limitN,
      values: this.values,
    };
    let rows: Row[];
    try {
      const res = await fetch(`${API_BASE}/api/admin/db`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${this.token}` },
        body: JSON.stringify(body),
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
      });
      const json = (await res.json().catch(() => ({}))) as { data?: Row[]; error?: string };
      if (!res.ok) {
        return { data: null as T, error: { message: json.error || `Errore API (${res.status})` } };
      }
      rows = json.data ?? [];
    } catch {
      return { data: null as T, error: { message: "API non raggiungibile" } };
    }
    if (this.mode === "single") {
      if (rows.length !== 1) return { data: null as T, error: { message: "Elemento non trovato" } };
      return { data: rows[0] as T, error: null };
    }
    if (this.mode === "maybe") {
      if (rows.length > 1) return { data: null as T, error: { message: "Più risultati inattesi" } };
      return { data: (rows[0] ?? null) as T, error: null };
    }
    return { data: rows as T, error: null };
  }

  then<R1 = DbResult<T>, R2 = never>(
    onfulfilled?: ((value: DbResult<T>) => R1 | PromiseLike<R1>) | null,
    onrejected?: ((reason: unknown) => R2 | PromiseLike<R2>) | null
  ): PromiseLike<R1 | R2> {
    return this.execute().then(onfulfilled, onrejected);
  }
}

export type AdminDb = {
  from: (table: string) => AdminQuery<Row[]>;
};

export function createAdminDb(token: string): AdminDb {
  return { from: (table: string) => new AdminQuery<Row[]>(token, table) };
}
