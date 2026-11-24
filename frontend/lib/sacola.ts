import type { Cupom, ItemSacola, Produto, Regras, Totais } from "./types";

const centavos = (v: number) => Math.round(v * 100) / 100;

export function estoqueDoTamanho(produto: Produto | undefined, tamanho: string) {
  return produto?.tamanhos.find((t) => t.rotulo === tamanho)?.estoque ?? 0;
}

/** Quantas unidades de um tamanho o cliente pode levar (estoque x limite por pedido). */
export function limiteDoTamanho(produto: Produto | undefined, tamanho: string, regras: Regras) {
  return Math.min(estoqueDoTamanho(produto, tamanho), regras.limitePorItem);
}

/**
 * Mesma conta que o servidor faz. Serve só para mostrar os valores na tela:
 * ao fechar o pedido, quem manda é o cálculo da API.
 */
export function calcularTotais(
  itens: ItemSacola[],
  produtos: Produto[],
  regras: Regras,
  cupom: Cupom | null,
): Totais {
  let subtotal = 0;
  let subtotalOriginal = 0;
  let qtdItens = 0;
  for (const item of itens) {
    const produto = produtos.find((p) => p.id === item.produtoId);
    if (!produto) continue;
    subtotal += produto.preco * item.quantidade;
    subtotalOriginal += Math.max(produto.precoOriginal ?? 0, produto.preco) * item.quantidade;
    qtdItens += item.quantidade;
  }
  subtotal = centavos(subtotal);
  subtotalOriginal = centavos(subtotalOriginal);

  const desconto = cupom && subtotal > 0 ? centavos(Math.min((subtotal * cupom.percentual) / 100, cupom.descontoMaximo)) : 0;
  const freteGratis = subtotal >= regras.freteGratisAcima;
  const frete = subtotal === 0 || freteGratis ? 0 : regras.freteFixo;

  return {
    subtotalOriginal,
    subtotal,
    desconto,
    frete,
    total: centavos(Math.max(0, subtotal - desconto + frete)),
    economia: centavos(subtotalOriginal - subtotal + desconto),
    qtdItens,
    freteGratis: subtotal > 0 && freteGratis,
    faltaParaFreteGratis: centavos(Math.max(0, regras.freteGratisAcima - subtotal)),
  };
}

/**
 * Remove itens de produtos que sumiram e reduz quantidades acima do estoque atual.
 * Devolve a MESMA lista quando nada muda, para não disparar renderizações em loop.
 */
export function ajustarAoEstoque(itens: ItemSacola[], produtos: Produto[], regras: Regras): ItemSacola[] {
  let mudou = false;
  const resultado: ItemSacola[] = [];

  for (const item of itens) {
    const produto = produtos.find((p) => p.id === item.produtoId);
    const limite = limiteDoTamanho(produto, item.tamanho, regras);
    if (limite <= 0) {
      mudou = true;
      continue;
    }
    if (item.quantidade > limite) {
      mudou = true;
      resultado.push({ ...item, quantidade: limite });
    } else {
      resultado.push(item);
    }
  }
  return mudou ? resultado : itens;
}
