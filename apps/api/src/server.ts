import Fastify from "fastify";
import type { Health } from "@fintrack/schemas";

const app = Fastify({ logger: true });

app.get("/health", async (): Promise<Health> => ({ status: "ok" }));

const port = Number(process.env.API_PORT ?? 3333);

// 127.0.0.1: a API só aceita conexões do próprio computador.
await app.listen({ port, host: "127.0.0.1" });