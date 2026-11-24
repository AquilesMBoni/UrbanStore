"use client";

import { useState, type FormEvent } from "react";
import { useLoja } from "./LojaProvider";
import LetterSpray from "./LetterSpray";
import { formatarPreco } from "@/lib/format";
import { CATEGORIAS } from "@/lib/types";

/** Demonstrativa, como na versão original: não guarda o e-mail em lugar nenhum. */
export function Newsletter() {
  const { regras } = useLoja();
  const [enviado, setEnviado] = useState(false);

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setEnviado(true);
    e.currentTarget.reset();
  }

  return (
    <section className="newsletter" aria-labelledby="titulo-newsletter">
      <div className="conteiner conteiner-estreito">
        <span className="kicker">EARLY ACCESS</span>
        <LetterSpray as="h2" id="titulo-newsletter" className="titulo-secao-pequeno sp-claro" text="ENTRE PARA A LISTA VIP" />
        <p>
          Receba acesso antecipado aos próximos drops e garanta <strong>{regras.cupomPercentual}% OFF</strong> imediato
          usando o código <code>{regras.cupomPromocional}</code> na sacola.
        </p>
        <form onSubmit={enviar}>
          <label htmlFor="news-email" className="sr-only">Seu melhor e-mail</label>
          <input id="news-email" type="email" required placeholder="Digite seu melhor e-mail" autoComplete="email" />
          <button type="submit" className="btn btn-escuro">INSCREVER</button>
        </form>
        {enviado && (
          <p className="newsletter-ok" role="status">
            Inscrição confirmada (demo)! Use o cupom {regras.cupomPromocional} na sacola.
          </p>
        )}
      </div>
    </section>
  );
}

export function Rodape() {
  const { regras, irParaCategoria } = useLoja();

  return (
    <footer className="rodape">
      <div className="conteiner">
        <div className="rodape-colunas">
          <div>
            <a href="#inicio" className="marca-logo">URBAN<span className="ponto">.</span>STORE</a>
            <p className="rodape-texto">
              Streetwear minimalista com estética industrial. Loja fictícia desenvolvida como projeto de portfólio,
              com backend em Spring Boot + SQLite e frontend em Next.js.
            </p>
          </div>
          <div>
            <h3 className="rodape-titulo">COLEÇÕES</h3>
            <ul className="rodape-menu">
              {CATEGORIAS.map((c) => (
                <li key={c}>
                  <a href="#catalogo" onClick={(e) => { e.preventDefault(); irParaCategoria(c); }}>{c}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="rodape-titulo">POLÍTICAS (DEMO)</h3>
            <ul className="rodape-menu">
              <li>Frete grátis acima de {formatarPreco(regras.freteGratisAcima)}</li>
              <li>Cupom promocional: {regras.cupomPromocional}</li>
              <li>Envio para todo o Brasil</li>
            </ul>
          </div>
          <div>
            <h3 className="rodape-titulo">ATENDIMENTO</h3>
            <p className="rodape-texto">contato@urbanstore.example</p>
            <p className="rodape-texto">Seg a Sex — 09h às 18h</p>
          </div>
        </div>
        <div className="rodape-base">
          <p>© {new Date().getFullYear()} URBAN STORE. Projeto demonstrativo de portfólio.</p>
          <a href="#inicio" className="rodape-topo">VOLTAR AO TOPO ↑</a>
        </div>
      </div>
    </footer>
  );
}
