import { describe, expect, it } from "vitest";
import { formatarLinhaDigitavel, lerLinhaDigitavel, lerLinkBoleto } from "@/lib/boleto";

const L47 = "23793381286000000000340000063305189010000012345";
const L48 = "836200000005667800481000180975657313001589636081";

describe("link do boleto", () => {
  it("vazio é sem boleto", () => {
    expect(lerLinkBoleto("  ")).toEqual({ ok: true, valor: null });
  });
  it("aceita o link do Drive", () => {
    const r = lerLinkBoleto("https://drive.google.com/file/d/abc123/view?usp=sharing");
    expect(r).toEqual({ ok: true, valor: "https://drive.google.com/file/d/abc123/view?usp=sharing" });
  });
  it("recusa o que não é http(s)", () => {
    expect(lerLinkBoleto("javascript:alert(1)").ok).toBe(false);
    expect(lerLinkBoleto("drive.google.com/x").ok).toBe(false);
  });
});

describe("linha digitável", () => {
  it("guarda só os números", () => {
    expect(lerLinhaDigitavel("23793.38128 60000.000003 40000.063305 1 89010000012345")).toEqual({ ok: true, valor: L47 });
  });
  it("aceita 48 números de conta de consumo", () => {
    expect(lerLinhaDigitavel(L48)).toEqual({ ok: true, valor: L48 });
  });
  it("recusa tamanho errado e diz quantos vieram", () => {
    const r = lerLinhaDigitavel("12345");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.erro).toContain("5 números");
  });
  it("formata como o banco imprime", () => {
    expect(formatarLinhaDigitavel(L47)).toBe("23793.38128 60000.000003 40000.063305 1 89010000012345");
    expect(formatarLinhaDigitavel(L48)).toBe("83620000000-5 66780048100-0 18097565731-3 00158963608-1");
  });
});
