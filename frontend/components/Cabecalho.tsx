"use client";

import { useState } from "react";
import { useLoja } from "./LojaProvider";
import SeletorTema from "./SeletorTema";
import { formatarPreco, rolarPara } from "@/lib/format";
import { CATEGORIAS } from "@/lib/types";

export default function Cabecalho() {
  const { regras, totais, filtros, setFiltros, irParaCategoria, abrirSacola } = useLoja();
  const [menuAberto, setMenuAberto] = useState(false);

  function ir(e: React.MouseEvent, categoria: string) {
    e.preventDefault();
    setMenuAberto(false);
    irParaCategoria(categoria);
  }

  return (
    <>
      <div className="promo">
        <div className="conteiner promo-interno">
          <span>
            FRETE GRÁTIS EM COMPRAS ACIMA DE <strong>{formatarPreco(regras.freteGratisAcima)}</strong>
          </span>
          <span className="promo-cupom">
            USE O CUPOM <strong>{regras.cupomPromocional}</strong> PARA {regras.cupomPercentual}% OFF
          </span>
        </div>
      </div>

      <header className={`navbar ${menuAberto ? "is-aberto" : ""}`}>
        <div className="conteiner navbar-interno">
          <a href="#inicio" className="marca-logo" aria-label="Urban Store, voltar ao início">
            URBAN<span className="ponto">.</span>STORE
          </a>

          <nav id="menu-principal" className="navbar-menu" aria-label="Navegação principal">
            <ul>
              <li>
                <a href="#catalogo" onClick={(e) => ir(e, "Todas")}>Shop All</a>
              </li>
              {CATEGORIAS.map((c) => (
                <li key={c}>
                  <a href="#catalogo" onClick={(e) => ir(e, c)}>{c}</a>
                </li>
              ))}
              <li>
                <a
                  href="#lookbook"
                  onClick={(e) => {
                    e.preventDefault();
                    setMenuAberto(false);
                    rolarPara("lookbook");
                  }}
                >
                  Lookbook
                </a>
              </li>
            </ul>

            <form className="busca" role="search" onSubmit={(e) => { e.preventDefault(); setMenuAberto(false); rolarPara("catalogo"); }}>
              <label htmlFor="busca-produtos" className="sr-only">Buscar produtos</label>
              <span className="busca-icone" aria-hidden="true">⌕</span>
              <input
                id="busca-produtos"
                type="search"
                placeholder="Buscar peça, cargo, hoodie..."
                autoComplete="off"
                value={filtros.busca}
                onChange={(e) => setFiltros({ busca: e.target.value })}
              />
              {filtros.busca && (
                <button type="button" className="busca-limpar" aria-label="Limpar busca" onClick={() => setFiltros({ busca: "" })}>
                  ✕
                </button>
              )}
            </form>

            {/* Em telas muito estreitas o seletor fica dentro do menu */}
            <SeletorTema className="tema-no-menu" />
          </nav>

          <div className="navbar-acoes">
            <SeletorTema className="tema-na-barra" />
            <button type="button" className="btn-sacola" onClick={abrirSacola} aria-label={`Abrir sacola, ${totais.qtdItens} itens`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              <span className="btn-sacola-texto">BAG</span>
              <span className="sacola-contador" key={totais.qtdItens}>{totais.qtdItens}</span>
            </button>

            <button
              type="button"
              className="navbar-toggle"
              aria-expanded={menuAberto}
              aria-controls="menu-principal"
              onClick={() => setMenuAberto((v) => !v)}
            >
              <span className="sr-only">{menuAberto ? "Fechar menu" : "Abrir menu"}</span>
              <i /><i /><i />
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
