import type { ReactNode } from "react";
import LetterSpray from "./LetterSpray";

type Marca = { nome: string; estilo: string; icone: ReactNode };

/*
 * Marcas FICTÍCIAS, desenhadas aqui mesmo em SVG para o site não depender de imagens externas.
 * Para usar logos de verdade, troque o conteúdo de "icone"/"nome" por <img src="/logos/arquivo.svg" />.
 */
const marcas: Marca[] = [
  { nome: "CONCRETE", estilo: "m-pesada", icone: <path d="M4 4h24v24H4z M4 28L28 4" /> },
  { nome: "Night Shift", estilo: "m-italica", icone: <path d="M22 5a11 11 0 1 0 5 19 9 9 0 0 1-5-19z" /> },
  { nome: "BLOCK/7", estilo: "m-mono", icone: <path d="M6 5h6v22H6z M14 11h6v16h-6z M22 17h6v10h-6z" /> },
  { nome: "RIPSTOP CO.", estilo: "m-larga", icone: <path d="M4 12h24 M4 20h24 M12 4v24 M20 4v24" /> },
  { nome: "KILN", estilo: "m-pesada", icone: <path d="M16 4L29 27H3z" /> },
  { nome: "asphalt", estilo: "m-fina", icone: <path d="M16 3l12 7v12l-12 7-12-7V10z" /> },
  { nome: "HEAVY LAB", estilo: "m-larga", icone: <path d="M16 4a12 12 0 1 0 0 24 12 12 0 0 0 0-24z M16 10v12 M10 16h12" /> },
  { nome: "DISTRICT 04", estilo: "m-mono", icone: <path d="M4 4l24 24 M28 4L4 28 M16 4v24" /> },
];

function Grupo({ oculto }: { oculto?: boolean }) {
  return (
    <ul className="marcas-grupo" aria-hidden={oculto || undefined}>
      {marcas.map((m) => (
        <li className={`marca ${m.estilo}`} key={m.nome}>
          <svg viewBox="0 0 32 32" className="marca-icone" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round">
            {m.icone}
          </svg>
          <span className="marca-nome">{m.nome}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Carrossel infinito de logos feito só com CSS.
 * O truque: o trilho tem 4 cópias idênticas da lista e anda exatamente a largura de UMA cópia
 * (-25%) por ciclo. Quando a animação recomeça, a posição é visualmente idêntica à inicial,
 * então não há salto. Só a primeira cópia é lida por leitores de tela.
 */
export default function CarrosselMarcas() {
  return (
    <section className="marcas" aria-label="Marcas parceiras">
      <LetterSpray as="h2" className="marcas-titulo sp-claro" text="MARCAS QUE CIRCULAM NA URBAN" step={35} />
      <div className="marcas-janela">
        <div className="marcas-trilho">
          <Grupo />
          <Grupo oculto />
          <Grupo oculto />
          <Grupo oculto />
        </div>
      </div>
    </section>
  );
}
