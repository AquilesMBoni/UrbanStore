"use client";

import { useLoja } from "./LojaProvider";
import { formatarPreco } from "@/lib/format";
import type { Produto } from "@/lib/types";

/** Card do catálogo. O título é um botão que ocupa o card inteiro: clicar em qualquer ponto abre a aba de vendas. */
export default function CardProduto({ produto }: { produto: Produto }) {
  const { abrirProduto } = useLoja();
  const esgotado = produto.estoqueTotal === 0;
  const ultimas = !esgotado && produto.estoqueTotal <= 3;

  return (
    <article className={`card ${esgotado ? "is-esgotado" : ""}`}>
      <div className="card-midia">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={produto.imagemUrl} alt="" loading="lazy" />
        <div className="card-selos">
          {esgotado && <span className="selo selo-esgotado">ESGOTADO</span>}
          {produto.novo && <span className="selo selo-novo">NOVO</span>}
          {produto.percentualDesconto > 0 && <span className="selo selo-desconto">-{produto.percentualDesconto}%</span>}
          {produto.maisVendido && <span className="selo selo-best">BEST-SELLER</span>}
          {ultimas && <span className="selo selo-ultimas">ÚLTIMAS UNIDADES</span>}
        </div>
        <span className="card-ver" aria-hidden="true">{esgotado ? "VER PEÇA" : "COMPRAR →"}</span>
      </div>

      <div className="card-info">
        <span className="card-categoria">{produto.categoria}</span>
        <h3 className="card-titulo">
          <button type="button" className="card-abrir" onClick={() => abrirProduto(produto.id)}>
            {produto.nome}
            <span className="sr-only">, ver detalhes e comprar</span>
          </button>
        </h3>
        <div className="card-precos">
          <span className="preco-atual">{formatarPreco(produto.preco)}</span>
          {produto.percentualDesconto > 0 && produto.precoOriginal !== null && (
            <span className="preco-original">{formatarPreco(produto.precoOriginal)}</span>
          )}
        </div>
        <ul className="card-tamanhos" aria-label="Tamanhos">
          {produto.tamanhos.map((t) => (
            <li key={t.rotulo} className={t.estoque === 0 ? "is-zerado" : ""}>{t.rotulo}</li>
          ))}
        </ul>
      </div>
    </article>
  );
}
