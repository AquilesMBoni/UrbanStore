import { ApiError } from "./api";
import { calcularTotais, estoqueDoTamanho } from "./sacola";
import type { Cupom, ItemSacola, Pagamento, Pedido, Produto, Regras } from "./types";

/**
 * Modo demonstração: o site roda sem o backend (ex.: deploy na Vercel).
 * Ative com NEXT_PUBLIC_DEMO_MODE=true. O catálogo vem de lib/fallback.ts e o cupom e o pedido
 * são simulados no navegador com as mesmas regras da API. Nada é gravado.
 */
export const DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

/** Mesmo teto de desconto do backend (urban.loja.cupom.desconto-maximo). */
const DESCONTO_MAXIMO_CUPOM = 50;

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function validarCupomDemo(codigo: string, regras: Regras): Promise<Cupom> {
  await esperar(300);
  if (codigo.trim().toUpperCase() !== regras.cupomPromocional.toUpperCase()) {
    throw new ApiError(404, "Cupom inválido ou expirado.");
  }
  return { codigo: regras.cupomPromocional, percentual: regras.cupomPercentual, descontoMaximo: DESCONTO_MAXIMO_CUPOM };
}

type DadosPedido = { nomeCliente: string; pagamento: Pagamento; itens: ItemSacola[] };

export async function criarPedidoDemo(
  dados: DadosPedido,
  produtos: Produto[],
  regras: Regras,
  cupom: Cupom | null,
): Promise<Pedido> {
  await esperar(600);
  for (const item of dados.itens) {
    const produto = produtos.find((p) => p.id === item.produtoId);
    if (!produto || estoqueDoTamanho(produto, item.tamanho) < item.quantidade) {
      throw new ApiError(409, `Estoque insuficiente para ${produto?.nome ?? "um dos itens"} (${item.tamanho}).`);
    }
  }
  const totais = calcularTotais(dados.itens, produtos, regras, cupom);
  return {
    codigo: `DEMO-${Date.now().toString(36).toUpperCase().slice(-6)}`,
    nomeCliente: dados.nomeCliente,
    pagamento: dados.pagamento,
    cupom: cupom?.codigo ?? null,
    subtotal: totais.subtotal,
    desconto: totais.desconto,
    frete: totais.frete,
    total: totais.total,
    status: "SIMULADO",
    criadoEm: new Date().toISOString(),
    itens: dados.itens.map((i) => {
      const produto = produtos.find((p) => p.id === i.produtoId)!;
      return { nomeProduto: produto.nome, tamanho: i.tamanho, quantidade: i.quantidade, precoUnitario: produto.preco };
    }),
  };
}
