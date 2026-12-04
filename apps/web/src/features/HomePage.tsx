import { formatBRL } from "@fintrack/core";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export function HomePage({ token }: { token:string }) {
  const [status, setStatus] = useState("Verificando acesso...");

  useEffect(() => {
    fetch("/api/me", { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => {
        if (response.ok) setStatus("Acesso confirmado pela API.");
        else if (response.status === 403) setStatus("Este usuário não tem acesso.");
        else setStatus(`A API respondeu com erro ${response.status}.`);
      })
      .catch(() => setStatus("Não foi possível façar com a API."));
  }, [token]);

  return (
    <main className="mx-auto mx-w-5xl px-4 py-6 sm:py-10">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-destaque sm:text-3xl">FinTrack</h1>
        <button
          onClick={() => supabase.auth.signOut()}
          className="rounded-lg border border-borda px-4 py-2 text-sm text-suave"
        >
          Sair
        </button>
      </header>
      <p className="mt-2 text-suave">{status}</p>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <article className="rounded-xl border border-borda bg-superficie p-6">
          <h2 className="text-sm text-suave">Saldo de exemplo (fictício)</h2>
          <p className="m-2 text-3xl font-semibold tabular-nums">{formatBRL(0)}</p>
        </article>
      </section>
    </main>
  )
}