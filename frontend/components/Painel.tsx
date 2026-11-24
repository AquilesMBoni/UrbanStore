"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  aberto: boolean;
  onFechar: () => void;
  titulo: string;
  lado?: "direita" | "centro";
  classe?: string;
  children: ReactNode;
};

const FOCAVEIS =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])';

/**
 * Base de todas as janelas da loja (aba de vendas, sacola e checkout).
 * Fecha com Esc ou clicando no fundo, prende o Tab dentro da janela e devolve o foco ao fechar.
 */
export default function Painel({ aberto, onFechar, titulo, lado = "direita", classe = "", children }: Props) {
  const caixaRef = useRef<HTMLDivElement>(null);
  const fecharRef = useRef(onFechar);
  fecharRef.current = onFechar; // sempre a versão mais recente, sem refazer o efeito abaixo

  useEffect(() => {
    if (!aberto) return;
    const anterior = document.activeElement as HTMLElement | null;
    const caixa = caixaRef.current;
    caixa?.focus({ preventScroll: true });

    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        fecharRef.current();
        return;
      }
      if (e.key !== "Tab" || !caixa) return;
      const itens = Array.from(caixa.querySelectorAll<HTMLElement>(FOCAVEIS)).filter((el) => el.offsetParent !== null);
      if (itens.length === 0) return;
      const primeiro = itens[0];
      const ultimo = itens[itens.length - 1];
      const ativo = document.activeElement;
      if (e.shiftKey && (ativo === primeiro || ativo === caixa)) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && ativo === ultimo) {
        e.preventDefault();
        primeiro.focus();
      }
    };

    document.addEventListener("keydown", aoTeclar);
    return () => {
      document.removeEventListener("keydown", aoTeclar);
      anterior?.focus?.({ preventScroll: true });
    };
  }, [aberto]);

  return (
    <div className={`painel painel-${lado} ${aberto ? "is-aberto" : ""} ${classe}`.trim()} inert={!aberto}>
      <div className="painel-fundo" onClick={onFechar} />
      <div className="painel-caixa" role="dialog" aria-modal="true" aria-label={titulo} tabIndex={-1} ref={caixaRef}>
        <button type="button" className="painel-fechar" onClick={onFechar} aria-label="Fechar">
          ✕
        </button>
        <div className="painel-rolagem">{children}</div>
      </div>
    </div>
  );
}
