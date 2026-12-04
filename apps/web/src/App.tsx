import { formatBRL } from "@fintrack/core";

export function App() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="text-3xl font-bold text-destaque">FinTrack</h1>
      <p className="mt-1 text-suave">Estrutura pronta.</p>

      <section className="mt-8 ronded-xl border border-borda bg-superficie p-6">
        <h2 className="text-sm text-suave">Saldo de Exemplo (fictício):</h2>
        <p className="mt-2 text-4xl font-semibold tabular-nums">{formatBRL(0)}</p>
      </section>
    </main>
  )
}