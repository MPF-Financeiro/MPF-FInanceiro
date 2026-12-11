"use client";

import { useEffect, useState } from "react";
import { useFormState } from "react-dom";
import { salvarBoleto } from "@/lib/acoes/titulos";
import { ESTADO_VAZIO } from "@/lib/acoes/comum";
import { formatarLinhaDigitavel } from "@/lib/boleto";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { BotaoEnviar, Campo, Erro, Grade, Sucesso } from "@/components/financeiro/formulario";

/**
 * O boleto mora no Drive; aqui fica o caminho até ele e a linha para colar no
 * banco. Na hora de pagar, tudo o que a pessoa precisa está nesta caixa.
 */
export function BoletoDoTitulo({
  id,
  url,
  linha,
  podeEditar,
}: {
  id: string;
  url: string | null;
  linha: string | null;
  podeEditar: boolean;
}) {
  const [estado, acao] = useFormState(salvarBoleto, ESTADO_VAZIO);
  const [editando, setEditando] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const tem = Boolean(url || linha);
  // Salvou: volta para a leitura, com o boleto novo já na tela.
  useEffect(() => {
    if (estado.ok) setEditando(false);
  }, [estado]);

  async function copiar() {
    if (!linha) return;
    try {
      await navigator.clipboard.writeText(linha);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      setCopiado(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Boleto</CardTitle>
        {podeEditar && !editando ? (
          <button
            type="button"
            onClick={() => setEditando(true)}
            className="text-[13px] text-brand underline decoration-brand/30 underline-offset-4"
          >
            {tem ? "Trocar" : "Anexar boleto"}
          </button>
        ) : null}
      </CardHeader>
      <CardBody className="space-y-4">
        <Sucesso>{estado.ok}</Sucesso>
        {!editando ? (
          tem ? (
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              {url ? (
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 shrink-0 items-center gap-2 rounded-[4px] border border-input bg-card px-4 text-sm font-medium hover:border-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <svg viewBox="0 0 16 16" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.4" className="size-4">
                    <path d="M9 2.5h4.5V7M13.5 2.5 7.5 8.5M11.5 9.5v3.2c0 .5-.3.8-.8.8H3.3c-.5 0-.8-.3-.8-.8V5.3c0-.5.3-.8.8-.8h3.2" />
                  </svg>
                  Abrir o PDF no Drive
                </a>
              ) : null}
              {linha ? (
                <div className="flex min-w-0 flex-1 items-center gap-2 rounded-[4px] border border-border bg-muted/40 px-3 py-2">
                  <code className="num min-w-0 flex-1 [overflow-wrap:anywhere] [word-break:normal] text-[13px] tracking-tight">
                    {formatarLinhaDigitavel(linha)}
                  </code>
                  <button
                    type="button"
                    onClick={copiar}
                    className="shrink-0 rounded-[4px] px-2 py-1 text-[13px] font-medium text-brand hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    aria-live="polite"
                  >
                    {copiado ? "Copiado" : "Copiar"}
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Nenhum boleto nesta conta. Guarde o PDF no Drive e cole o link aqui, junto com a linha
              digitável, para tê-los à mão na hora de pagar.
            </p>
          )
        ) : (
          <form action={acao} className="space-y-4">
            <input type="hidden" name="id" value={id} />
            <Erro>{estado.erro}</Erro>
            <Grade colunas={2}>
              <Campo rotulo="Link do boleto" htmlFor="boletoUrl" opcional dica="O link de compartilhamento do PDF no Drive.">
                <Input
                  id="boletoUrl"
                  name="boletoUrl"
                  type="url"
                  inputMode="url"
                  defaultValue={url ?? ""}
                  placeholder="https://drive.google.com/…"
                />
              </Campo>
              <Campo rotulo="Linha digitável" htmlFor="boletoLinha" opcional dica="Pode colar com pontos e espaços.">
                <Input
                  id="boletoLinha"
                  name="boletoLinha"
                  inputMode="numeric"
                  autoComplete="off"
                  className="num"
                  defaultValue={linha ? formatarLinhaDigitavel(linha) : ""}
                />
              </Campo>
            </Grade>
            <div className="flex flex-wrap items-center gap-3">
              <BotaoEnviar enviando="Salvando…">Salvar boleto</BotaoEnviar>
              <button
                type="button"
                onClick={() => setEditando(false)}
                className="text-[13px] text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground"
              >
                Cancelar
              </button>
              <span className="text-xs text-muted-foreground">Os dois em branco tiram o boleto da conta.</span>
            </div>
          </form>
        )}
      </CardBody>
    </Card>
  );
}
