import { describe, expect, it } from "vitest";
import { buildApp } from "./app";

const app = buildApp({
  allowedUserId: "dono",
  getUserId: async (token) => ({ "token-dono": "dono", "token-outro": "outro"})[token] ?? null
});

const me = (authorization?: string) => app.inject({ url: "/me", headers: authorization? {authorization} : {}});

describe("autenticação", () => {
  it("recusa quem não envou token", async () => {
    expect((await me()).statusCode).toBe(401);
  });

  it("recusa token inválido", async () => {
    expect((await me("Bearer falso")).statusCode).toBe(401);
  });

  it("recusa outro usuário", async () => {
    expect((await me("Bearer token-outro")).statusCode).toBe(403);
  });

  it("libera o dono", async () => {
    expect((await me("Bearer token-dono")).statusCode).toBe(200);
  });
});