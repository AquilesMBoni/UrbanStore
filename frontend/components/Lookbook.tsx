"use client";

import { useEffect, useState, type PointerEvent as ReactPointerEvent } from "react";
import LetterSpray from "./LetterSpray";
import { useLoja } from "./LojaProvider";
import Preco from "./Preco";
import { LOOKS, lookCompleto, montarLook } from "@/lib/looks";
import type { Produto } from "@/lib/types";

const INTERVALO = 6500; // tempo de cada look, em ms

/**
 * Lookbook em carrossel com autoplay. Cada look é montado só com peças do catálogo,
 * e "COMPRAR O LOOK" coloca todas elas na Urban Bag de uma vez.
 *
 * O autoplay pausa com o mouse em cima, com o foco do teclado dentro, pelo botão de pausa
 * e, para quem pediu menos movimento no sistema, nem começa.
 */
export default function Lookbook() {
  const { produtos, adicionarLook, abrirSacola, mostrarAviso, abrirProduto } = useLoja();
  const looks = LOOKS.filter((l) => lookCompleto(l, produtos));

  const [indice, setIndice] = useState(0);
  const [pausadoPeloUsuario, setPausadoPeloUsuario] = useState(false);
  const [interagindo, setInteragindo] = useState(false);
  const [reduzir, setReduzir] = useState(false);
  const [toqueInicial, setToqueInicial] = useState<number | null>(null);

  useEffect(() => {
    const consulta = window.matchMedia("(prefers-reduced-motion: reduce)");
    const atualizar = () => setReduzir(consulta.matches);
    atualizar();
    consulta.addEventListener("change", atualizar);
    return () => consulta.removeEventListener("change", atualizar);
  }, []);

  const total = looks.length;
  const rodando = total > 1 && !pausadoPeloUsuario && !interagindo && !reduzir;

  // Um temporizador por look: ao mudar o look (sozinho ou por clique), a contagem recomeça
  useEffect(() => {
    if (!rodando) return;
    const id = window.setTimeout(() => setIndice((i) => (i + 1) % total), INTERVALO);
    return () => window.clearTimeout(id);
  }, [rodando, indice, total]);

  if (total === 0) return null;

  const atual = Math.min(indice, total - 1);
  const ir = (i: number) => setIndice(((i % total) + total) % total);

  function comprar(lookId: string) {
    const look = looks.find((l) => l.id === lookId);
    if (!look) return;
    const r = adicionarLook(look);
    mostrarAviso(r.mensagem);
    if (r.ok) abrirSacola();
  }

  function aoSoltar(e: ReactPointerEvent) {
    if (toqueInicial === null) return;
    const dx = e.clientX - toqueInicial;
    setToqueInicial(null);
    if (Math.abs(dx) > 50) ir(atual + (dx < 0 ? 1 : -1));
  }

  return (
    <section className="editorial" id="lookbook" aria-labelledby="titulo-lookbook">
      <div className="conteiner">
        <div className="editorial-caixa">
          <header className="editorial-topo">
            <span className="editorial-tag">LOOKBOOK // INDUSTRIAL EDITION</span>
            <LetterSpray as="h2" id="titulo-lookbook" className="editorial-titulo" text="CONSTRUÍDO PARA DURAR NAS RUAS." />
          </header>

          <div
            className="carrossel"
            role="group"
            aria-roledescription="carrossel"
            aria-label="Looks da coleção"
            onPointerEnter={(e) => e.pointerType === "mouse" && setInteragindo(true)}
            onPointerLeave={(e) => e.pointerType === "mouse" && setInteragindo(false)}
            onFocus={(e) => e.target.matches(":focus-visible") && setInteragindo(true)}
            onBlur={() => setInteragindo(false)}
          >
            <div
              className="carrossel-janela"
              onPointerDown={(e) => e.pointerType !== "mouse" && setToqueInicial(e.clientX)}
              onPointerUp={aoSoltar}
              onPointerCancel={() => setToqueInicial(null)}
            >
              <div
                className="carrossel-trilho"
                style={{ transform: `translate3d(-${atual * 100}%, 0, 0)` }}
                aria-live={rodando ? "off" : "polite"}
              >
                {looks.map((look, i) => {
                  const { pecas } = montarLook(look, produtos);
                  const ativo = i === atual;
                  // As fotos são das próprias peças do look: cada foto mostra uma peça do conjunto
                  const fotos = look.destaques
                    .map((id) => produtos.find((x) => x.id === id))
                    .filter((x): x is Produto => x !== undefined);
                  const totalLook = pecas.reduce((s, p) => s + p.produto.preco, 0);
                  const totalOriginal = pecas.reduce((s, p) => s + Math.max(p.produto.precoOriginal ?? 0, p.produto.preco), 0);

                  return (
                    <div
                      className="look"
                      key={look.id}
                      role="group"
                      aria-roledescription="slide"
                      aria-label={`${i + 1} de ${total}: ${look.nome}`}
                      aria-hidden={ativo ? undefined : true}
                      inert={!ativo}
                    >
                      <div className="look-texto">
                        <span className="editorial-tag">{look.tag}</span>
                        <h3 className="look-nome">{look.nome}</h3>
                        <p className="look-descricao">{look.descricao}</p>

                        <ul className="look-pecas">
                          {pecas.map(({ produto, tamanho }) => (
                            <li key={produto.id}>
                              <button type="button" onClick={() => abrirProduto(produto.id)}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={produto.imagemUrl} alt="" loading="lazy" />
                                <span className="look-peca-info">
                                  <strong>{produto.nome}</strong>
                                  <small>Tam. {tamanho} · ver peça</small>
                                </span>
                                <Preco atual={produto.preco} original={produto.precoOriginal} />
                              </button>
                            </li>
                          ))}
                        </ul>

                        <div className="look-total">
                          <span>TOTAL DO LOOK</span>
                          <Preco atual={totalLook} original={totalOriginal} />
                        </div>
                        <button type="button" className="btn btn-lima btn-grande" onClick={() => comprar(look.id)}>
                          COMPRAR O LOOK
                        </button>
                      </div>

                      <div className="look-fotos">
                        {fotos.map((produto) => (
                          <button type="button" className="look-foto" key={produto.id} onClick={() => abrirProduto(produto.id)}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={produto.imagemUrl} alt={`${produto.nome}, peça do look ${look.nome}`} loading="lazy" />
                            <span className="look-foto-legenda">{produto.nome}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="carrossel-controles">
              <ol className="carrossel-pontos">
                {looks.map((look, i) => (
                  <li key={look.id}>
                    <button type="button" onClick={() => ir(i)} aria-label={`Ir para o look ${i + 1}: ${look.nome}`} aria-current={i === atual ? "true" : undefined}>
                      <span className="barra-ponto">
                        {i === atual && (
                          <span
                            key={`${atual}-${rodando}`}
                            className={`barra-ponto-fill ${rodando ? "is-rodando" : "is-parado"}`}
                            style={{ animationDuration: `${INTERVALO}ms` }}
                          />
                        )}
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
              <div className="carrossel-botoes">
                <button type="button" onClick={() => setPausadoPeloUsuario((p) => !p)} aria-label={pausadoPeloUsuario ? "Retomar apresentação automática" : "Pausar apresentação automática"}>
                  {pausadoPeloUsuario || reduzir ? "▶" : "❚❚"}
                </button>
                <button type="button" onClick={() => ir(atual - 1)} aria-label="Look anterior">←</button>
                <button type="button" onClick={() => ir(atual + 1)} aria-label="Próximo look">→</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
