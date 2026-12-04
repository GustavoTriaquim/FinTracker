import { formatBRL } from "@fintrack/core";

export function App() {
  return (
    <main>
      <h1>FinTrack</h1>
      <p>Estrutura pronta. Saldo de exemplo (fictício): {formatBRL(0)}</p>
    </main>
  );
}