import { readFileSync, readdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";

// Banco Postgres em memória: não precisa de Docker e não toca nos seus dados.
const db = new PGlite();
const user = "00000000-0000-0000-0000-000000000001";
const account = "00000000-0000-0000-0000-000000000002";

const insert = (columns: string, values: string) =>
  db.exec(
    `insert into transactions (user_id, description, amount_cents, due_date, ${columns})
     values ('${user}', 'teste', 100, '2000-01-01', ${values})`,
  );

beforeAll(async () => {
  // Imita a tabela de usuários que o Supabase já possui.
  await db.exec("create schema auth; create table auth.users (id uuid primary key);");

  const dir = new URL("../../drizzle/", import.meta.url);
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    await db.exec(readFileSync(new URL(file, dir), "utf8"));
  }

  await db.exec(`
    insert into auth.users values ('${user}');
    insert into accounts (id, user_id, name, type)
    values ('${account}', '${user}', 'Conta fictícia', 'checking');
  `);
});

describe("schema", () => {
  it("aceita uma despesa válida", async () => {
    await expect(insert("type, account_id", `'expense', '${account}'`)).resolves.toBeDefined();
  });

  it("exige uma conta ou cartão", async () => {
    await expect(insert("type", "'expense'")).rejects.toThrow("transactions_source");
  });

  it("exige destino na transferência", async () => {
    await expect(insert("type, account_id", `'transfer', '${account}'`)).rejects.toThrow(
      "transactions_destination",
    );
  });

  it("mantém RLS ativo em todas as tabelas", async () => {
    const result = await db.query(
      "select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity",
    );
    expect(result.rows).toEqual([]);
  });
});