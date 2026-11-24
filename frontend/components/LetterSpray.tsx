"use client";

import { createElement, useEffect, useRef, type CSSProperties, type ElementType } from "react";

type Props = {
  text: string;
  as?: ElementType;
  id?: string;
  className?: string;
  /** Atraso antes da primeira letra, em ms. */
  delay?: number;
  /** Intervalo entre letras, em ms. */
  step?: number;
};

/**
 * Número "aleatório" (0 a 1) que é sempre o mesmo para o mesmo índice.
 * Não usamos Math.random porque o servidor e o navegador sorteariam valores diferentes
 * e o React reclamaria da diferença (erro de hidratação).
 */
function pseudo(i: number, sal: number) {
  const h = (Math.imul(i + 1, 2654435761) ^ Math.imul(sal + 7, 40503)) >>> 0;
  return (h % 1000) / 1000;
}

/**
 * Letter Fade-in com efeito de spray: cada letra "é pintada" em sequência. Ela chega
 * desfocada, grande e levemente fora do lugar, assenta no traço e deixa para trás
 * uma névoa e respingos de tinta lima (veja .sp-* no globals.css).
 * Leitores de tela recebem o texto inteiro; as letras soltas ficam ocultas para eles.
 */
export default function LetterSpray({ text, as = "span", id, className, delay = 0, step = 55 }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      el.classList.add("sp-in");
      return;
    }
    const obs = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) {
          el.classList.add("sp-in");
          obs.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  let indice = 0;
  const palavras = text.split(/(\s+)/).map((parte, p) => {
    if (/^\s+$/.test(parte)) return " ";
    return (
      <span className="sp-palavra" key={p}>
        {Array.from(parte).map((letra, j) => {
          const i = indice++;
          const estilo = {
            "--i": i,
            "--rx": `${((pseudo(i, 1) - 0.5) * 0.5).toFixed(2)}em`,
            "--ry": `${((pseudo(i, 2) - 0.5) * 0.6).toFixed(2)}em`,
            "--rot": `${((pseudo(i, 3) - 0.5) * 36).toFixed(0)}deg`,
            "--px": `${(30 + pseudo(i, 4) * 40).toFixed(0)}%`,
          } as CSSProperties;
          return (
            <span className="sp-char" style={estilo} key={j}>
              <span className="sp-letra">{letra}</span>
            </span>
          );
        })}
      </span>
    );
  });

  const estiloRaiz = { "--sp-delay": `${delay}ms`, "--sp-step": `${step}ms` } as CSSProperties;

  return createElement(
    as,
    { ref, id, className: `sp ${className ?? ""}`.trim(), style: estiloRaiz },
    <span className="sr-only">{text}</span>,
    <span aria-hidden="true">{palavras}</span>,
  );
}
