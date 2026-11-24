import type { Produto } from "./types";

/** Uma peça do look. O tamanho é o preferido: se estiver esgotado, usamos o mais próximo com estoque. */
export type PecaLook = { produtoId: number; tamanho: string };

export type Look = {
  id: string;
  nome: string;
  tag: string;
  descricao: string;
  /** Ids das duas peças do look cuja foto é mostrada ao lado (precisam estar em `pecas`). */
  destaques: [number, number];
  pecas: PecaLook[];
};

/*
 * Os looks são montados só com peças do catálogo (ids de DadosIniciais.java):
 * 1 Oversized Core · 2 Graphic District · 3 Heavyweight Blank · 4 Boxy Essential · 5 Zip Cargo Hoodie
 * 6 Cargo Utility · 7 Wide Leg Denim · 8 6 Panel Urban · 9 Shoulder Bag Tech · 10 Street Pack
 */
export const LOOKS: Look[] = [
  {
    id: "night-shift",
    nome: "NIGHT SHIFT",
    tag: "LOOK 01 // BÁSICO PESADO",
    descricao: "Camiseta oversized, cargo utilitária e boné: o uniforme para atravessar a cidade depois do expediente.",
    destaques: [1, 6],
    pecas: [
      { produtoId: 1, tamanho: "M" },
      { produtoId: 6, tamanho: "40" },
      { produtoId: 8, tamanho: "Único" },
    ],
  },
  {
    id: "concrete-district",
    nome: "CONCRETE DISTRICT",
    tag: "LOOK 02 // GRÁFICO E AMPLO",
    descricao: "Estampa tipográfica, jeans wide leg e shoulder bag tech. Volume embaixo, detalhe em cima.",
    destaques: [2, 7],
    pecas: [
      { produtoId: 2, tamanho: "M" },
      { produtoId: 7, tamanho: "40" },
      { produtoId: 9, tamanho: "Único" },
    ],
  },
  {
    id: "heavy-rotation",
    nome: "HEAVY ROTATION",
    tag: "LOOK 03 // INVERNO URBANO",
    descricao: "Moletom boxy, calça cargo e o pack de meias. Conforto de 420 GSM para os dias frios.",
    destaques: [4, 6],
    pecas: [
      { produtoId: 4, tamanho: "M" },
      { produtoId: 6, tamanho: "40" },
      { produtoId: 10, tamanho: "Único" },
    ],
  },
  {
    id: "zip-and-go",
    nome: "ZIP & GO",
    tag: "LOOK 04 // CAMADAS",
    descricao: "Hoodie zip por cima da heavyweight branca, jeans largo e bolsa transversal. Camadas que funcionam.",
    destaques: [5, 7],
    pecas: [
      { produtoId: 5, tamanho: "M" },
      { produtoId: 3, tamanho: "G" },
      { produtoId: 7, tamanho: "38" },
      { produtoId: 9, tamanho: "Único" },
    ],
  },
];

/** O tamanho preferido, se tiver estoque. Senão o vizinho mais próximo que tenha. `null` = peça esgotada. */
export function resolverTamanho(produto: Produto, preferido: string): string | null {
  const lista = produto.tamanhos;
  const indicePreferido = lista.findIndex((t) => t.rotulo === preferido);
  if (indicePreferido >= 0 && lista[indicePreferido].estoque > 0) return preferido;

  const base = indicePreferido >= 0 ? indicePreferido : Math.floor(lista.length / 2);
  let melhor: string | null = null;
  let menorDistancia = Infinity;
  for (let k = 0; k < lista.length; k++) {
    const distancia = Math.abs(k - base);
    if (lista[k].estoque > 0 && distancia < menorDistancia) {
      melhor = lista[k].rotulo;
      menorDistancia = distancia;
    }
  }
  return melhor;
}

export type PecaResolvida = { produto: Produto; tamanho: string };

/** Cruza o look com o catálogo atual: peças disponíveis (já com o tamanho) e nomes das esgotadas. */
export function montarLook(look: Look, produtos: Produto[]) {
  const pecas: PecaResolvida[] = [];
  const esgotadas: string[] = [];
  for (const peca of look.pecas) {
    const produto = produtos.find((p) => p.id === peca.produtoId);
    if (!produto) continue;
    const tamanho = resolverTamanho(produto, peca.tamanho);
    if (tamanho) pecas.push({ produto, tamanho });
    else esgotadas.push(produto.nome);
  }
  return { pecas, esgotadas };
}

/** Um look só aparece se todas as suas peças existirem no catálogo. */
export const lookCompleto = (look: Look, produtos: Produto[]) =>
  look.pecas.every((peca) => produtos.some((p) => p.id === peca.produtoId));
