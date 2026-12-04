/** Valores monetários são sempre inteiros em centavos. */
export function sumCents(values: number[]): number {
  return values.reduce((total, value) => {
    if (!Number.isSafeInteger(value)) {
      throw new Error(`Valor em centavos inválido: ${value}`);
    }
    return total + value;
  }, 0);
}

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function formatBRL(cents: number): string {
  return brl.format(cents / 100);
}