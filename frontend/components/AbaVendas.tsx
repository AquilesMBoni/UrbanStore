"use client";

import { useEffect, useRef, useState } from "react";
import Painel from "./Painel";
import { useLoja } from "./LojaProvider";
import { formatarPreco } from "@/lib/format";
import { limiteDoTamanho } from "@/lib/sacola";
import type { Produto } from "@/lib/types";

/**
 * A "aba de vendas": abre ao clicar em qualquer peça do catálogo.
 * Guardamos a última peça aberta para o conteúdo não sumir durante a animação de fechar.
 */
export default function AbaVendas() {
  const { produtoAberto, fecharProduto } = useLoja();
  const ultimo = useRef<Produto | null>(null);
  if (produtoAberto) ultimo.current = produtoAberto;
  const produto = ultimo.current;

  return (
    <Painel
      aberto={produtoAberto !== null}
      onFechar={fecharProduto}
      titulo={produto ? `Comprar ${produto.nome}` : "Detalhes da peça"}
      classe="painel-venda"
    >
      {/* key: ao trocar de peça ("Complete o look") o tamanho e a quantidade escolhidos recomeçam */}
      {produto && <Venda key={produto.id} produto={produto} />}
    </Painel>
  );
}

function Venda({ produto }: { produto: Produto }) {
  const {
    produtos, regras, sacola, adicionar, abrirSacola, abrirCheckout, abrirProduto, fecharProduto, mostrarAviso,
  } = useLoja();
  const raiz = useRef<HTMLDivElement>(null);

  const unico = produto.tamanhos.length === 1 && produto.tamanhos[0].estoque > 0 ? produto.tamanhos[0].rotulo : "";
  const [tamanho, setTamanho] = useState(unico);
  const [quantidade, setQuantidade] = useState(1);
  const [mensagem, setMensagem] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);

  // Ao trocar de peça, volta ao topo da janela
  useEffect(() => {
    raiz.current?.closest<HTMLElement>(".painel-rolagem")?.scrollTo({ top: 0 });
  }, []);

  const esgotado = produto.estoqueTotal === 0;
  const escolhido = produto.tamanhos.find((t) => t.rotulo === tamanho);
  const limite = tamanho ? limiteDoTamanho(produto, tamanho, regras) : 1;
  const naSacola = sacola.find((i) => i.produtoId === produto.id && i.tamanho === tamanho)?.quantidade ?? 0;

  const sugestoes = produtos
    .filter((p) => p.id !== produto.id && p.categoria !== produto.categoria && p.estoqueTotal > 0)
    .slice(0, 3);

  function escolherTamanho(rotulo: string) {
    setTamanho(rotulo);
    setQuantidade(1);
    setMensagem(null);
  }

  function adicionarASacola(): boolean {
    if (!tamanho) {
      setMensagem({ tipo: "erro", texto: "Escolha um tamanho antes de continuar." });
      return false;
    }
    const r = adicionar(produto.id, tamanho, quantidade);
    setMensagem({ tipo: r.ok ? "ok" : "erro", texto: r.mensagem });
    if (r.ok) mostrarAviso(r.mensagem);
    return r.ok;
  }

  function comprarAgora() {
    if (adicionarASacola()) {
      fecharProduto();
      abrirCheckout();
    }
  }

  return (
    <div className="venda" ref={raiz}>
      <div className="venda-foto">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={produto.imagemUrl} alt={produto.nome} />
        <div className="card-selos">
          {produto.novo && <span className="selo selo-novo">NOVO</span>}
          {produto.maisVendido && <span className="selo selo-best">BEST-SELLER</span>}
        </div>
      </div>

      <div className="venda-info">
        <span className="kicker">{produto.categoria}</span>
        <h2 className="venda-titulo">{produto.nome}</h2>

        <div className="venda-precos">
          <span className="venda-preco">{formatarPreco(produto.preco)}</span>
          {produto.percentualDesconto > 0 && produto.precoOriginal !== null && (
            <>
              <span className="preco-original">{formatarPreco(produto.precoOriginal)}</span>
              <span className="selo selo-desconto">-{produto.percentualDesconto}%</span>
            </>
          )}
        </div>
        <p className="venda-parcela">ou 6x de {formatarPreco(produto.preco / 6)} sem juros (simulação)</p>

        <p className="venda-descricao">{produto.descricao}</p>
        <p className="venda-material"><strong>Composição:</strong> {produto.material}</p>

        {esgotado ? (
          <p className="venda-aviso venda-aviso-erro">Peça esgotada no momento.</p>
        ) : (
          <>
            <div className="venda-rotulo">
              <span id="rotulo-tamanho">SELECIONE O TAMANHO</span>
              {escolhido && (
                <span className={`venda-estoque ${escolhido.estoque <= 3 ? "is-pouco" : ""}`}>
                  {escolhido.estoque <= 3
                    ? `Restam só ${escolhido.estoque} ${escolhido.estoque === 1 ? "unidade" : "unidades"}`
                    : "Em estoque"}
                </span>
              )}
            </div>
            <div className="tamanhos" role="group" aria-labelledby="rotulo-tamanho">
              {produto.tamanhos.map((t) => (
                <button
                  key={t.rotulo}
                  type="button"
                  className={`tamanho ${tamanho === t.rotulo ? "is-ativo" : ""}`}
                  aria-pressed={tamanho === t.rotulo}
                  disabled={t.estoque === 0}
                  onClick={() => escolherTamanho(t.rotulo)}
                >
                  {t.rotulo}
                  {t.estoque === 0 && <span className="sr-only"> (esgotado)</span>}
                </button>
              ))}
            </div>

            <div className="venda-quantidade">
              <span id="rotulo-qtd">QUANTIDADE</span>
              <div className="stepper" role="group" aria-labelledby="rotulo-qtd">
                <button type="button" aria-label="Diminuir quantidade" disabled={quantidade <= 1} onClick={() => setQuantidade((q) => q - 1)}>−</button>
                <output aria-live="polite">{quantidade}</output>
                <button type="button" aria-label="Aumentar quantidade" disabled={!tamanho || quantidade >= limite} onClick={() => setQuantidade((q) => q + 1)}>+</button>
              </div>
              {naSacola > 0 && <span className="venda-na-sacola">{naSacola} já na sacola</span>}
            </div>

            <div className="venda-botoes">
              <button type="button" className="btn btn-lima btn-grande" onClick={adicionarASacola}>
                ADICIONAR À SACOLA — {formatarPreco(produto.preco * quantidade)}
              </button>
              <button type="button" className="btn btn-escuro btn-grande" onClick={comprarAgora}>
                COMPRAR AGORA
              </button>
            </div>
          </>
        )}

        {mensagem && (
          <p className={`venda-aviso ${mensagem.tipo === "erro" ? "venda-aviso-erro" : "venda-aviso-ok"}`} role="status">
            {mensagem.texto}
            {mensagem.tipo === "ok" && (
              <>
                {" "}
                <button type="button" className="link-simples" onClick={() => { fecharProduto(); abrirSacola(); }}>Ver sacola</button>
              </>
            )}
          </p>
        )}

        <ul className="venda-garantias">
          <li>✓ Troca grátis na primeira compra em até 30 dias</li>
          <li>✓ Frete grátis acima de {formatarPreco(regras.freteGratisAcima)}</li>
          <li>✓ PIX, cartão ou boleto (checkout demonstrativo, sem cobrança real)</li>
        </ul>

        {sugestoes.length > 0 && (
          <div className="venda-look">
            <h3 className="kicker">COMPLETE O LOOK</h3>
            <ul>
              {sugestoes.map((s) => (
                <li key={s.id}>
                  <button type="button" onClick={() => abrirProduto(s.id)}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.imagemUrl} alt="" loading="lazy" />
                    <span className="venda-look-nome">{s.nome}</span>
                    <span className="venda-look-preco">{formatarPreco(s.preco)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
