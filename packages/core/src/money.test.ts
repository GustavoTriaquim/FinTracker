import { describe, expect, it } from "vitest";
import { formatBRL, sumCents } from "./money";

describe("money", () => {
  it("soma centavos sem erro de arredondamento", () => {
    expect(sumCents([10, 20])).toBe(30);
  });

  it("rejeita valores fracionados", () => {
    expect(() => sumCents([10.5])).toThrow();
  });

  it("formata em reais", () => {
    expect(formatBRL(123456).replace(/\s/g, " ")).toBe("R$ 1.234,56");
  });
});