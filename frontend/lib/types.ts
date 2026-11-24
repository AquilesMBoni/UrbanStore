export type Tamanho = { rotulo: string; estoque: number };

export type Produto = {
  id: number;
  nome: string;
  categoria: string;
  descricao: string;
  material: string;
  preco: number;
  precoOriginal: number | null;
  percentualDesconto: number;
  imagemUrl: string;
  novo: boolean;
  maisVendido: boolean;
  palavrasChave: string[];
  estoqueTotal: number;
  tamanhos: Tamanho[];
  ordem: number;
};

/** Regras comerciais vindas da API (GET /api/loja). */
export type Regras = {
  freteGratisAcima: number;
  freteFixo: number;
  limitePorItem: number;
  cupomPromocional: string;
  cupomPercentual: number;
};

export type Cupom = { codigo: string; percentual: number; descontoMaximo: number };

export type ItemSacola = { produtoId: number; tamanho: string; quantidade: number };

export type Pagamento = "PIX" | "CARTAO" | "BOLETO";

export type ItemPedido = { nomeProduto: string; tamanho: string; quantidade: number; precoUnitario: number };

export type Pedido = {
  codigo: string;
  nomeCliente: string;
  pagamento: Pagamento;
  cupom: string | null;
  subtotal: number;
  desconto: number;
  frete: number;
  total: number;
  status: string;
  criadoEm: string;
  itens: ItemPedido[];
};

export type Totais = {
  /** Soma dos preços "de" (antes do desconto das peças). */
  subtotalOriginal: number;
  subtotal: number;
  desconto: number;
  frete: number;
  total: number;
  /** Quanto o cliente economiza: desconto das peças + cupom. */
  economia: number;
  qtdItens: number;
  freteGratis: boolean;
  faltaParaFreteGratis: number;
};

export const CATEGORIAS = ["Camisetas", "Moletons", "Calças", "Acessórios"] as const;
