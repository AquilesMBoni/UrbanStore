"use client";

import { useState } from "react";
import Painel from "./Painel";
import { useLoja } from "./LojaProvider";
import Preco from "./Preco";
import ResumoTotais from "./ResumoTotais";
import { formatarPreco } from "@/lib/format";
import { limiteDoTamanho } from "@/lib/sacola";

export default function Sacola() {
  const {
    sacolaAberta, fecharSacola, sacola, produtos, regras, totais, cupom,
    alterarQuantidade, remover, aplicarCupom, removerCupom, abrirCheckout,
  } = useLoja();

  const [codigo, setCodigo] = useState("");
  const [retorno, setRetorno] = useState<{ ok: boolean; texto: string } | null>(null);
  const [validando, setValidando] = useState(false);

  const progresso = Math.min(100, Math.round((totais.subtotal / regras.freteGratisAcima) * 100));

  async function aplicar() {
    setValidando(true);
    const r = await aplicarCupom(codigo);
    setValidando(false);
    setRetorno({ ok: r.ok, texto: r.mensagem });
    if (r.ok) setCodigo("");
  }

  function finalizar() {
    fecharSacola();
    abrirCheckout();
  }

  return (
    <Painel aberto={sacolaAberta} onFechar={fecharSacola} titulo="Sacola de compras" classe="painel-sacola">
      <div className="sacola">
        <header className="sacola-topo">
          <h2 className="sacola-titulo">URBAN BAG</h2>
          <p>{totais.qtdItens === 1 ? "1 item selecionado" : `${totais.qtdItens} itens selecionados`}</p>
        </header>

        <div className="sacola-frete">
          <p>
            {totais.subtotal === 0 ? (
              <>Compre acima de <strong>{formatarPreco(regras.freteGratisAcima)}</strong> e ganhe <strong>FRETE GRÁTIS</strong></>
            ) : totais.freteGratis ? (
              <>Parabéns! Você desbloqueou <strong>FRETE GRÁTIS</strong></>
            ) : (
              <>Faltam <strong>{formatarPreco(totais.faltaParaFreteGratis)}</strong> para ganhar <strong>FRETE GRÁTIS</strong></>
            )}
          </p>
          <div className="barra" role="progressbar" aria-label="Progresso para frete grátis" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progresso}>
            <div className={`barra-preenchida ${totais.freteGratis ? "is-completa" : ""}`} style={{ width: `${progresso}%` }} />
          </div>
        </div>

        {sacola.length === 0 ? (
          <div className="sacola-vazia">
            <p className="sacola-vazia-titulo">SUA SACOLA ESTÁ VAZIA</p>
            <p>Explore o catálogo e adicione suas peças favoritas.</p>
            <button type="button" className="btn btn-lima" onClick={fecharSacola}>EXPLORAR CATÁLOGO</button>
          </div>
        ) : (
          <>
            <ul className="sacola-itens">
              {sacola.map((item) => {
                const produto = produtos.find((p) => p.id === item.produtoId);
                if (!produto) return null;
                const limite = limiteDoTamanho(produto, item.tamanho, regras);
                return (
                  <li className="sacola-item" key={`${item.produtoId}:${item.tamanho}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={produto.imagemUrl} alt="" />
                    <div className="sacola-item-info">
                      <h3>{produto.nome}</h3>
                      <p>Tamanho: {item.tamanho} • {formatarPreco(produto.preco)} un.</p>
                      <div className="sacola-item-linha">
                        <div className="stepper stepper-pequeno" role="group" aria-label={`Quantidade de ${produto.nome}`}>
                          <button type="button" aria-label="Diminuir quantidade" onClick={() => alterarQuantidade(item.produtoId, item.tamanho, -1)}>−</button>
                          <output>{item.quantidade}</output>
                          <button type="button" aria-label="Aumentar quantidade" disabled={item.quantidade >= limite} onClick={() => alterarQuantidade(item.produtoId, item.tamanho, 1)}>+</button>
                        </div>
                        <div className="sacola-item-total">
                          <Preco atual={produto.preco * item.quantidade} original={produto.precoOriginal === null ? null : produto.precoOriginal * item.quantidade} />
                          <button type="button" className="link-simples" onClick={() => remover(item.produtoId, item.tamanho)}>Remover</button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <footer className="sacola-rodape">
              {cupom ? (
                <p className="cupom-aplicado">
                  <span>Cupom <strong>{cupom.codigo}</strong> aplicado</span>
                  <button type="button" aria-label="Remover cupom" onClick={() => { removerCupom(); setRetorno(null); }}>✕</button>
                </p>
              ) : (
                <details className="cupom">
                  <summary>Possui um cupom promocional?</summary>
                  <div className="cupom-campo">
                    <label htmlFor="cupom-codigo" className="sr-only">Código do cupom</label>
                    <input
                      id="cupom-codigo"
                      type="text"
                      placeholder={`Ex: ${regras.cupomPromocional}`}
                      value={codigo}
                      autoCapitalize="characters"
                      onChange={(e) => setCodigo(e.target.value.toUpperCase())}
                      onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); aplicar(); } }}
                    />
                    <button type="button" className="btn btn-escuro btn-pequeno" onClick={aplicar} disabled={validando}>
                      {validando ? "..." : "Aplicar"}
                    </button>
                  </div>
                  {retorno && <p className={`cupom-retorno ${retorno.ok ? "is-ok" : "is-erro"}`} role="status">{retorno.texto}</p>}
                </details>
              )}

              <ResumoTotais />

              <button type="button" className="btn btn-lima btn-grande btn-bloco" onClick={finalizar}>FINALIZAR COMPRA</button>
            </footer>
          </>
        )}
      </div>
    </Painel>
  );
}
