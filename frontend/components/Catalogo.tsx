"use client";

import { useMemo, useState } from "react";
import CardProduto from "./CardProduto";
import LetterSpray from "./LetterSpray";
import { useLoja, type Ordenacao } from "./LojaProvider";
import { formatarPreco, normalizar } from "@/lib/format";
import { CATEGORIAS, type Produto } from "@/lib/types";

const ORDENACOES: { valor: Ordenacao; rotulo: string }[] = [
  { valor: "destaques", rotulo: "Ordenar: Destaques" },
  { valor: "recentes", rotulo: "Mais recentes" },
  { valor: "menor-preco", rotulo: "Menor preço" },
  { valor: "maior-preco", rotulo: "Maior preço" },
  { valor: "maior-desconto", rotulo: "Maior desconto" },
];

function ordenar(lista: Produto[], ordem: Ordenacao) {
  const copia = [...lista];
  switch (ordem) {
    case "recentes": return copia.sort((a, b) => Number(b.novo) - Number(a.novo) || a.ordem - b.ordem);
    case "menor-preco": return copia.sort((a, b) => a.preco - b.preco);
    case "maior-preco": return copia.sort((a, b) => b.preco - a.preco);
    case "maior-desconto": return copia.sort((a, b) => b.percentualDesconto - a.percentualDesconto);
    default: return copia.sort((a, b) => a.ordem - b.ordem);
  }
}

export default function Catalogo() {
  const { produtos, filtros, setFiltros, limparFiltros } = useLoja();
  const [filtrosAbertos, setFiltrosAbertos] = useState(false);

  const visiveis = useMemo(() => {
    const termo = normalizar(filtros.busca);
    const filtrados = produtos.filter((p) => {
      if (filtros.categoria !== "Todas" && p.categoria !== filtros.categoria) return false;
      if (filtros.min !== null && p.preco < filtros.min) return false;
      if (filtros.max !== null && p.preco > filtros.max) return false;
      if (filtros.somenteNovos && !p.novo) return false;
      if (termo && !normalizar(`${p.nome} ${p.categoria} ${p.palavrasChave.join(" ")}`).includes(termo)) return false;
      return true;
    });
    return ordenar(filtrados, filtros.ordem);
  }, [produtos, filtros]);

  const chips: { rotulo: string; remover: () => void }[] = [];
  if (filtros.categoria !== "Todas") chips.push({ rotulo: `Categoria: ${filtros.categoria}`, remover: () => setFiltros({ categoria: "Todas" }) });
  if (filtros.min !== null) chips.push({ rotulo: `Mín: ${formatarPreco(filtros.min)}`, remover: () => setFiltros({ min: null }) });
  if (filtros.max !== null) chips.push({ rotulo: `Máx: ${formatarPreco(filtros.max)}`, remover: () => setFiltros({ max: null }) });
  if (filtros.somenteNovos) chips.push({ rotulo: "Apenas NOVO", remover: () => setFiltros({ somenteNovos: false }) });
  if (filtros.busca.trim()) chips.push({ rotulo: `Busca: "${filtros.busca.trim()}"`, remover: () => setFiltros({ busca: "" }) });

  const numero = (v: string) => (v === "" ? null : Math.max(0, Number(v)));

  return (
    <section className="catalogo" id="catalogo" aria-labelledby="titulo-catalogo">
      <div className="conteiner">
        <div className="catalogo-topo">
          <div>
            <span className="kicker">CATÁLOGO OFICIAL</span>
            <LetterSpray as="h2" id="titulo-catalogo" className="titulo-secao sp-claro" text="COLLECTION 2026" />
          </div>
          <div className="catalogo-controles">
            <button type="button" className="btn btn-contorno btn-filtros" aria-expanded={filtrosAbertos} aria-controls="filtros" onClick={() => setFiltrosAbertos((v) => !v)}>
              ⚙ Filtros
            </button>
            <span className="contador" role="status">
              {visiveis.length === 1 ? "1 produto encontrado" : `${visiveis.length} produtos encontrados`}
            </span>
            <label htmlFor="ordem" className="sr-only">Ordenar produtos por</label>
            <select id="ordem" className="select" value={filtros.ordem} onChange={(e) => setFiltros({ ordem: e.target.value as Ordenacao })}>
              {ORDENACOES.map((o) => <option key={o.valor} value={o.valor}>{o.rotulo}</option>)}
            </select>
          </div>
        </div>

        {chips.length > 0 && (
          <div className="chips">
            <ul>
              {chips.map((c) => (
                <li className="chip" key={c.rotulo}>
                  {c.rotulo}
                  <button type="button" onClick={c.remover} aria-label={`Remover filtro ${c.rotulo}`}>✕</button>
                </li>
              ))}
            </ul>
            <button type="button" className="link-simples" onClick={limparFiltros}>Limpar tudo</button>
          </div>
        )}

        <div className="catalogo-corpo">
          <aside id="filtros" className={`filtros ${filtrosAbertos ? "is-aberto" : ""}`} aria-label="Filtros do catálogo">
            <fieldset className="filtro-grupo">
              <legend className="filtro-titulo">CATEGORIAS</legend>
              {["Todas", ...CATEGORIAS].map((c) => (
                <label className="filtro-opcao" key={c}>
                  <input type="radio" name="categoria" checked={filtros.categoria === c} onChange={() => setFiltros({ categoria: c })} />
                  <span>{c === "Todas" ? "Todas as peças" : c}</span>
                </label>
              ))}
            </fieldset>

            <fieldset className="filtro-grupo">
              <legend className="filtro-titulo">FAIXA DE PREÇO (R$)</legend>
              <div className="filtro-preco">
                <label>
                  <span>Mínimo</span>
                  <input type="number" inputMode="numeric" min={0} step={10} placeholder="0" value={filtros.min ?? ""} onChange={(e) => setFiltros({ min: numero(e.target.value) })} />
                </label>
                <label>
                  <span>Máximo</span>
                  <input type="number" inputMode="numeric" min={0} step={10} placeholder="300" value={filtros.max ?? ""} onChange={(e) => setFiltros({ max: numero(e.target.value) })} />
                </label>
              </div>
            </fieldset>

            <fieldset className="filtro-grupo">
              <legend className="filtro-titulo">DESTAQUES</legend>
              <label className="filtro-opcao">
                <input type="checkbox" checked={filtros.somenteNovos} onChange={(e) => setFiltros({ somenteNovos: e.target.checked })} />
                <span>Apenas lançamentos (NOVO)</span>
              </label>
            </fieldset>

            <button type="button" className="btn btn-contorno btn-bloco" onClick={limparFiltros}>Redefinir filtros</button>
          </aside>

          <div className="catalogo-lista">
            {visiveis.length > 0 ? (
              <ul className="grade-produtos">
                {visiveis.map((p) => (
                  <li key={p.id}><CardProduto produto={p} /></li>
                ))}
              </ul>
            ) : (
              <div className="vazio">
                <h3>NENHUMA PEÇA ENCONTRADA</h3>
                <p>Não encontramos produtos com essa combinação de filtros ou termo de busca.</p>
                <button type="button" className="btn btn-lima" onClick={limparFiltros}>LIMPAR FILTROS E VER TUDO</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
