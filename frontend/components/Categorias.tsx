"use client";

import { useLoja } from "./LojaProvider";
import LetterSpray from "./LetterSpray";
import { CATEGORIAS } from "@/lib/types";

const FOTOS: Record<string, string> = {
  Camisetas: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=700&q=80",
  Moletons: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=700&q=80",
  Calças: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=700&q=80",
  Acessórios: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=700&q=80",
};

/** Seção escura (o spray lima só aparece bem em fundo escuro) com o título pintado a spray. */
export default function Categorias() {
  const { produtos, irParaCategoria } = useLoja();

  return (
    <section className="estilo" id="estilo">
      <div className="conteiner">
        <div className="estilo-topo">
          <div>
            <span className="kicker kicker-lima">SHOP BY CATEGORY</span>
            <LetterSpray as="h2" text="NAVEGUE POR ESTILO" className="estilo-titulo" delay={200} />
          </div>
          <a
            href="#catalogo"
            className="ver-todos"
            onClick={(e) => {
              e.preventDefault();
              irParaCategoria("Todas");
            }}
          >
            VER TODOS OS ITENS →
          </a>
        </div>

        <ul className="estilo-grade">
          {CATEGORIAS.map((cat) => {
            const qtd = produtos.filter((p) => p.categoria === cat).length;
            return (
              <li key={cat}>
                <button type="button" className="tile" onClick={() => irParaCategoria(cat)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={FOTOS[cat]} alt="" loading="lazy" />
                  <span className="tile-sombra">
                    <span className="tile-qtd">{String(qtd).padStart(2, "0")} {qtd === 1 ? "PEÇA" : "PEÇAS"}</span>
                    <span className="tile-nome">{cat.toUpperCase()}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
