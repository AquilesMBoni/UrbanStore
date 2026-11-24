"use client";

import { useEffect, useRef } from "react";
import { useLoja } from "./LojaProvider";
import LetterSpray from "./LetterSpray";
import { rolarPara } from "@/lib/format";

/**
 * Topo do site com parallax em camadas.
 *
 * Como funciona: a rolagem da página (em px) vira a variável CSS --y na seção. Cada camada
 * usa --y multiplicada por um fator diferente no CSS: quanto menor o fator, mais "longe" a
 * camada parece estar. Assim o JavaScript só escreve um número por quadro e o CSS faz o resto.
 */
export default function HeroParallax() {
  const secaoRef = useRef<HTMLElement>(null);
  const { setFiltros, regras } = useLoja();

  useEffect(() => {
    const secao = secaoRef.current;
    if (!secao) return;

    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)");
    let quadro = 0;
    let anterior = -1;

    const atualizar = () => {
      quadro = 0;
      // Passou da altura do topo? Não há mais nada para mover: congela o valor
      const y = reduzir.matches ? 0 : Math.min(Math.max(window.scrollY, 0), secao.offsetHeight * 1.1);
      if (y === anterior) return;
      anterior = y;
      secao.style.setProperty("--y", y.toFixed(1));
    };

    const aoRolar = () => {
      if (!quadro) quadro = requestAnimationFrame(atualizar);
    };

    atualizar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    window.addEventListener("resize", aoRolar);
    reduzir.addEventListener("change", aoRolar);
    return () => {
      window.removeEventListener("scroll", aoRolar);
      window.removeEventListener("resize", aoRolar);
      reduzir.removeEventListener("change", aoRolar);
      if (quadro) cancelAnimationFrame(quadro);
    };
  }, []);

  function verNovidades() {
    setFiltros({ categoria: "Todas", somenteNovos: true });
    rolarPara("catalogo");
  }

  return (
    <section className="hero" id="inicio" ref={secaoRef} aria-label="Apresentação da coleção">
      {/* Camada 1: foto ao fundo, a que mais demora a se mexer */}
      <div className="hero-camada hero-fundo" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1800&q=80"
          alt=""
          fetchPriority="high"
        />
      </div>
      <div className="hero-veu" aria-hidden="true" />

      {/* Camada 2: grade industrial */}
      <div className="hero-camada hero-grade" aria-hidden="true" />

      {/* Camada 3: palavra gigante, desliza para o lado */}
      <div className="hero-camada hero-gigante" aria-hidden="true">
        <span className="hero-gigante-linha">URBAN</span>
        <span className="hero-gigante-linha hero-gigante-contorno">STORE</span>
      </div>

      <div className="conteiner hero-conteudo">
        {/* Camada 4: texto, sobe devagar */}
        <div className="hero-texto">
          <div className="hero-tag">NEW DROP — COLLECTION 2026</div>
          <h1 className="hero-titulo">
            <LetterSpray text="YOUR STYLE." delay={250} />{" "}
            <br />
            {/* a segunda linha começa quando a primeira termina de ser "pintada" */}
            <LetterSpray text="YOUR RULES." className="texto-lima" delay={250 + "YOUR STYLE.".length * 55} />
          </h1>
          <p className="hero-lead">
            Modelagens boxy e oversized, tecidos pesados de alta gramatura e estética industrial pensada para o dia a
            dia nas ruas.
          </p>
          <div className="hero-acoes">
            <a
              href="#catalogo"
              className="btn btn-lima btn-grande"
              onClick={(e) => {
                e.preventDefault();
                setFiltros({ categoria: "Todas", somenteNovos: false });
                rolarPara("catalogo");
              }}
            >
              EXPLORAR COLEÇÃO
            </a>
            <button type="button" className="btn btn-linha btn-grande" onClick={verNovidades}>
              VER NOVIDADES
            </button>
          </div>
          <dl className="hero-specs">
            <div>
              <dt>280 GSM</dt>
              <dd>Algodão Heavyweight</dd>
            </div>
            <div>
              <dt>LIMITED</dt>
              <dd>Tiragens Numeradas</dd>
            </div>
            <div>
              <dt>{regras.cupomPercentual}% OFF</dt>
              <dd>Cupom {regras.cupomPromocional}</dd>
            </div>
          </dl>
        </div>

        {/* Camada 5: cartão e adesivo, a camada mais "perto" de quem olha (sobe mais rápido) */}
        <div className="hero-frente" aria-hidden="true">
          <figure className="hero-cartao">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=85"
              alt=""
            />
            <figcaption>
              <span>DROP 04 // CONCRETE DISTRICT</span>
              <strong>EST. 2026</strong>
            </figcaption>
          </figure>
          <div className="hero-adesivo">
            <svg viewBox="0 0 120 120">
              <defs>
                <path id="hero-circulo" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
              </defs>
              <circle cx="60" cy="60" r="58" className="adesivo-fundo" />
              <text className="adesivo-texto">
                <textPath href="#hero-circulo" textLength="270" lengthAdjust="spacing">
                  NEW DROP • COLLECTION 2026 •{" "}
                </textPath>
              </text>
              <path d="M48 52 L72 52 M72 52 L72 76 M72 52 L46 78" className="adesivo-seta" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
