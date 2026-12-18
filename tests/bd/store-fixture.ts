// Test-only Supabase-shaped adapter. Business logic uses the real migration and
// PostgreSQL functions; no external database or provider is contacted.
import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import type { Store } from "../../lib/bd/store";

function identifier(v: string) {
  if (!/^[a-z_][a-z0-9_]*$/.test(v))
    throw new Error("Unsafe fixture identifier");
  return `"${v}"`;
}
export async function fixtureStore() {
  const pg = new PGlite();
  await pg.exec(
    "create role anon; create role authenticated; create role service_role bypassrls; create schema auth; create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql as $$ select null::uuid $$;",
  );
  await pg.exec(
    await readFile("supabase/migrations/0011_business_development.sql", "utf8"),
  );
  class Query implements PromiseLike<unknown> {
    operation = "select";
    filters: { column: string; operator: string; value: unknown }[] = [];
    rows: Record<string, unknown>[] = [];
    returning = false;
    one = false;
    optional = false;
    sort = "";
    maximum = 1000;
    offset = 0;
    conflict = "";
    ignore = false;
    count = false;
    constructor(public table: string) {}
    select(_cols?: string, options?: { count?: string }) {
      if (this.operation !== "select") this.returning = true;
      this.count = Boolean(options?.count);
      return this;
    }
    eq(column: string, value: unknown) {
      this.filters.push({ column, operator: "=", value });
      return this;
    }
    gte(column: string, value: unknown) {
      this.filters.push({ column, operator: ">=", value });
      return this;
    }
    in(column: string, value: unknown[]) {
      this.filters.push({ column, operator: "in", value });
      return this;
    }
    contains(column: string, value: unknown[]) {
      this.filters.push({ column, operator: "@>", value });
      return this;
    }
    not(column: string, _operator: string, value: string) {
      this.filters.push({
        column,
        operator: "not in",
        value: value.slice(1, -1).split(","),
      });
      return this;
    }
    or(value: string) {
      const [column, , ...parts] = value.split(".");
      return this.eq(column, parts.join("."));
    }
    order(column: string, options?: { ascending?: boolean }) {
      this.sort = ` order by ${identifier(column)} ${options?.ascending === false ? "desc" : "asc"}`;
      return this;
    }
    limit(value: number) {
      this.maximum = value;
      return this;
    }
    range(start: number, end: number) {
      this.offset = start;
      this.maximum = end - start + 1;
      return this;
    }
    single() {
      this.one = true;
      return this;
    }
    maybeSingle() {
      this.one = true;
      this.optional = true;
      return this;
    }
    insert(rows: Record<string, unknown> | Record<string, unknown>[]) {
      this.operation = "insert";
      this.rows = Array.isArray(rows) ? rows : [rows];
      return this;
    }
    upsert(
      rows: Record<string, unknown> | Record<string, unknown>[],
      options?: { onConflict?: string; ignoreDuplicates?: boolean },
    ) {
      this.insert(rows);
      this.conflict = options?.onConflict || "id";
      this.ignore = Boolean(options?.ignoreDuplicates);
      return this;
    }
    update(row: Record<string, unknown>) {
      this.operation = "update";
      this.rows = [row];
      return this;
    }
    async run() {
      try {
        const params: unknown[] = [];
        const bind = (v: unknown) => {
          params.push(
            typeof v === "object" && v !== null && !Array.isArray(v)
              ? JSON.stringify(v)
              : v,
          );
          return `$${params.length}`;
        };
        const where = () =>
          this.filters.length
            ? " where " +
              this.filters
                .map((f) =>
                  f.operator === "in" || f.operator === "not in"
                    ? `${identifier(f.column)} ${f.operator} (${(f.value as unknown[]).map(bind).join(",")})`
                    : `${identifier(f.column)} ${f.operator} ${bind(f.value)}`,
                )
                .join(" and ")
            : "";
        let sql = "";
        if (this.operation === "select")
          sql = `select * from ${identifier(this.table)}${where()}${this.sort} limit ${this.maximum} offset ${this.offset}`;
        else if (this.operation === "update") {
          const pairs = Object.entries(this.rows[0]).filter(
            ([, v]) => v !== undefined,
          );
          sql = `update ${identifier(this.table)} set ${pairs.map(([k, v]) => `${identifier(k)}=${bind(v)}`).join(",")}${where()} returning *`;
        } else {
          const keys = Object.keys(this.rows[0]).filter(
            (k) => this.rows[0][k] !== undefined,
          );
          sql = `insert into ${identifier(this.table)} (${keys.map(identifier).join(",")}) values ${this.rows.map((row) => `(${keys.map((k) => bind(row[k])).join(",")})`).join(",")}`;
          if (this.conflict)
            sql += ` on conflict (${this.conflict.split(",").map(identifier).join(",")}) do ${
              this.ignore
                ? "nothing"
                : "update set " +
                  keys
                    .filter((k) => k !== this.conflict)
                    .map((k) => `${identifier(k)}=excluded.${identifier(k)}`)
                    .join(",")
            }`;
          sql += " returning *";
        }
        const result = await pg.query<Record<string, unknown>>(sql, params);
        const rows = result.rows.map((row) =>
          Object.fromEntries(
            Object.entries(row).map(([k, v]) => [
              k,
              typeof v === "string" && /(?:_usd|_million)$/.test(k)
                ? Number(v)
                : v instanceof Date
                  ? v.toISOString()
                  : v,
            ]),
          ),
        );
        if (this.one && !this.optional && rows.length !== 1)
          throw new Error("Expected a single fixture row");
        return {
          data:
            this.operation !== "select" && !this.returning
              ? null
              : this.one
                ? (rows[0] ?? null)
                : rows,
          error: null,
          count: this.count ? rows.length : undefined,
        };
      } catch (error) {
        return {
          data: null,
          error: {
            message:
              error instanceof Error ? error.message : "Fixture query failed",
            code: (error as { code?: string }).code,
          },
        };
      }
    }
    then<TResult1 = unknown, TResult2 = never>(
      resolve?: ((value: unknown) => TResult1 | PromiseLike<TResult1>) | null,
      reject?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
    ): PromiseLike<TResult1 | TResult2> {
      return this.run().then(resolve, reject);
    }
  }
  const db = {
    from: (table: string) => new Query(table),
    async rpc(name: string, args: Record<string, unknown> = {}) {
      try {
        const pairs = Object.entries(args),
          values = pairs.map(([, v]) =>
            typeof v === "object" && v !== null ? JSON.stringify(v) : v,
          );
        const sql = `select * from ${identifier(name)}(${pairs.map(([k], i) => `${identifier(k)}=>$${i + 1}`).join(",")})`;
        const result = await pg.query<Record<string, unknown>>(sql, values);
        return {
          data:
            name === "bd_claim_task"
              ? result.rows
              : (result.rows[0]?.[name] ?? null),
          error: null,
        };
      } catch (error) {
        return { data: null, error: { message: (error as Error).message } };
      }
    },
  } as unknown as Store;
  return { db, pg };
}
