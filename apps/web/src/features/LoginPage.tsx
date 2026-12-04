import { type SubmitEvent, useState} from "react";
import { supabase } from "../lib/supabase";

const field =
  "mt-1 w-full rounded-lg border border-borda bg-fundo px-3 py-3 text-base outline-none focus:border-destaque"

export function LoginPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setLoading(true);
    setError("");

    const { error } = await supabase.auth.signInWithPassword({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });

    if (error) setError("Não foi possível entrar. Confira e-mail, senha e cconexão.")
    setLoading(false);
  }
  
  return (
    <main className="flex min-h-dvh items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-xl border border-borda bg-superficie p-6 sm:p-8"
      >
        <h1 className="text-2xl font-bold text-destaque">FinTrack</h1>

        <label className="mt-6 block text-sm text-suave">
          E-mail
          <input 
            className={field}
            type="email"
            name="email"
            autoComplete="username"
            required 
          />
        </label>

        <label className="mt-4 block text-sm text-suave">
          Senha
          <input 
            className={field}
            type="password"
            name="password"
            autoComplete="current-password"
            required 
          />
        </label>

        {error && (
          <p role="alert" className="mt-4 text-sm text-error">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full rounded-lg bg-destaque py-3 font-semibold text-fundo disabled:opacity-60"
        >
          {loading ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </main>
  )
}