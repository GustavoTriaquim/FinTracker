import Fastify, {type FastifyServerOptions } from "fastify";
import type { Health } from "@fintrack/schemas";

export interface AppOptions {
  /** Devolve o ID do usuário dono do token, ou null se o token for inválido */
  getUserId: (token: string) => Promise<string | null>;
  allowedUserId: string;
  logger?: FastifyServerOptions["logger"];
}

export function buildApp({ getUserId, allowedUserId, logger = false }: AppOptions) {
  const app = Fastify({ logger });

  app.get("/health", async (): Promise<Health> => ({ status: "ok" }));

  app.register(async (privateRoutes) => {
    privateRoutes.addHook("onRequest", async (request, reply) => {
      const [scheme, token] = request.headers.authorization?.split(" ") ?? [];
      
    const userId = scheme === "Bearer" && token ? await getUserId(token) : null;

    if (!userId) return reply.code(401).send({ error: "Não autenticado" });
    if (userId !== allowedUserId) return reply.code(403).send({ error: "Acesso negado" });
    });

    privateRoutes.get("/me", async () => ({ id: allowedUserId }));
  });

  return app;
}