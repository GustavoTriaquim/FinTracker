import { createClient } from "@supabase/supabase-js";
import { buildApp } from "./app";
import { requireEnv } from "./env";

const supabase = createClient(
  requireEnv("VITE_SUPABASE_URL"),
  requireEnv("VITE_SUPABASE_PUBLISHABLE_KEY"),
  { auth: { persistSession: false, autoRefreshToken: false } },
);

const app = buildApp({
  logger: true,
  allowedUserId: requireEnv("ALLOWED_USER_ID"),
  getUserId: async (token) => {
    const { data, error } = await supabase.auth.getUser(token);
    
    return error ? null : data.user.id;
  },
});

const port = Number(process.env.API_PORT ?? 3333);

await app.listen({ port, host: "127.0.0.1" });