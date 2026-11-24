"use client";

import { useEffect, useSyncExternalStore } from "react";

export type Modo = "light" | "auto" | "dark";

const CHAVE = "urbanTema"; // a mesma do script no layout.tsx
const EVENTO = "urban-tema";

function lerModo(): Modo {
  try {
    const salvo = localStorage.getItem(CHAVE);
    return salvo === "light" || salvo === "dark" ? salvo : "auto";
  } catch {
    return "auto";
  }
}

function assinar(avisar: () => void) {
  window.addEventListener(EVENTO, avisar);
  window.addEventListener("storage", avisar); // mudança feita em outra aba
  return () => {
    window.removeEventListener(EVENTO, avisar);
    window.removeEventListener("storage", avisar);
  };
}

/** Grava no <html> o tema que vale agora (data-tema) e a escolha da pessoa (data-modo). */
function aplicar(modo: Modo) {
  const escuro = modo === "dark" || (modo === "auto" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  const raiz = document.documentElement;
  raiz.dataset.modo = modo;
  raiz.dataset.tema = escuro ? "dark" : "light";
}

const OPCOES: { modo: Modo; rotulo: string; icone: React.ReactNode }[] = [
  {
    modo: "light",
    rotulo: "Tema claro",
    icone: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </>
    ),
  },
  {
    modo: "auto",
    rotulo: "Tema automático (segue o sistema)",
    icone: (
      <>
        <rect x="3" y="4" width="18" height="12" rx="1.5" />
        <path d="M8 20h8M12 16v4" />
      </>
    ),
  },
  {
    modo: "dark",
    rotulo: "Tema escuro",
    icone: <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />,
  },
];

/** Três botões: claro, automático e escuro. A escolha fica salva no navegador. */
export default function SeletorTema({ className = "" }: { className?: string }) {
  const modo = useSyncExternalStore(assinar, lerModo, (): Modo => "auto");
  // Falso durante a hidratação: nesse instante `modo` ainda é o valor do servidor ("auto") e não pode sobrescrever
  // o tema que o script do layout.tsx já aplicou. Verdadeiro assim que o valor real do navegador está disponível.
  const montado = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  useEffect(() => {
    if (!montado) return;
    aplicar(modo);
    if (modo !== "auto") return;
    // No automático, acompanha o sistema em tempo real (ex.: o celular escurece ao anoitecer)
    const consulta = window.matchMedia("(prefers-color-scheme: dark)");
    const seguir = () => aplicar("auto");
    consulta.addEventListener("change", seguir);
    return () => consulta.removeEventListener("change", seguir);
  }, [modo, montado]);

  function escolher(novo: Modo) {
    try {
      if (novo === "auto") localStorage.removeItem(CHAVE);
      else localStorage.setItem(CHAVE, novo);
    } catch {
      // sem storage: vale só até recarregar a página
    }
    window.dispatchEvent(new Event(EVENTO));
  }

  return (
    <div className={`tema ${className}`.trim()} role="group" aria-label="Tema do site">
      {OPCOES.map((o) => (
        <button key={o.modo} type="button" aria-pressed={modo === o.modo} aria-label={o.rotulo} title={o.rotulo} onClick={() => escolher(o.modo)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {o.icone}
          </svg>
        </button>
      ))}
    </div>
  );
}
