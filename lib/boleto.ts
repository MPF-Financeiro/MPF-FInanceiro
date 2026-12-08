/**
 * Boleto guardado no Drive: o sistema só aponta para ele. Aqui ficam as regras
 * do link e da linha digitável, sem banco nem tela, para o teste alcançar.
 */

export type ResultadoBoleto<T> = { ok: true; valor: T } | { ok: false; erro: string };

/** Link do PDF. Vazio é "sem boleto"; só http(s), para não abrir nada estranho. */
export function lerLinkBoleto(entrada: string | null | undefined): ResultadoBoleto<string | null> {
  const texto = (entrada ?? "").trim();
  if (!texto) return { ok: true, valor: null };
  let url: URL;
  try {
    url = new URL(texto);
  } catch {
    return { ok: false, erro: "O link do boleto não parece um endereço. Copie o link de compartilhamento do Drive." };
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return { ok: false, erro: "O link do boleto tem de começar com https://." };
  }
  if (texto.length > 2000) return { ok: false, erro: "Link longo demais." };
  return { ok: true, valor: url.toString() };
}

/**
 * Linha digitável: 47 números (boleto de banco) ou 48 (conta de consumo e
 * tributo). Aceita com pontos e espaços, guarda só os números.
 */
export function lerLinhaDigitavel(entrada: string | null | undefined): ResultadoBoleto<string | null> {
  const digitos = (entrada ?? "").replace(/\D/g, "");
  if (!digitos) return { ok: true, valor: null };
  if (digitos.length !== 47 && digitos.length !== 48) {
    return {
      ok: false,
      erro: `A linha digitável tem ${digitos.length} números; a de um boleto tem 47 (ou 48, em conta de consumo).`,
    };
  }
  return { ok: true, valor: digitos };
}

/** Como o banco imprime: blocos separados, fácil de conferir de olho. */
export function formatarLinhaDigitavel(digitos: string): string {
  if (digitos.length === 47) {
    const d = digitos;
    return `${d.slice(0, 5)}.${d.slice(5, 10)} ${d.slice(10, 15)}.${d.slice(15, 21)} ${d.slice(21, 26)}.${d.slice(26, 32)} ${d.slice(32, 33)} ${d.slice(33)}`;
  }
  if (digitos.length === 48) {
    return [0, 12, 24, 36].map((i) => `${digitos.slice(i, i + 11)}-${digitos.slice(i + 11, i + 12)}`).join(" ");
  }
  return digitos;
}
