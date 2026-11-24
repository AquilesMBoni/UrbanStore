import type { Produto, Regras } from "./types";

// Conteúdo usado só quando a API está desligada, para o site não quebrar no desenvolvimento.
// (Fonte da verdade: backend/.../config/DadosIniciais.java. Nesse modo o checkout não funciona.)

export const regrasFallback: Regras = {
  freteGratisAcima: 299,
  freteFixo: 19.9,
  limitePorItem: 10,
  cupomPromocional: "URBAN10",
  cupomPercentual: 10,
};

const foto = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=85`;

function p(
  id: number, nome: string, categoria: string, preco: number, precoOriginal: number, imagem: string,
  novo: boolean, maisVendido: boolean, material: string, descricao: string, palavrasChave: string,
  tamanhos: [string, number][],
): Produto {
  return {
    id, nome, categoria, descricao, material, preco, precoOriginal,
    percentualDesconto: Math.round(((precoOriginal - preco) / precoOriginal) * 100),
    imagemUrl: foto(imagem), novo, maisVendido,
    palavrasChave: palavrasChave.split(","),
    estoqueTotal: tamanhos.reduce((soma, [, e]) => soma + e, 0),
    tamanhos: tamanhos.map(([rotulo, estoque]) => ({ rotulo, estoque })),
    ordem: id,
  };
}

export const produtosFallback: Produto[] = [
  p(1, "Oversized Core", "Camisetas", 89.9, 119.9, "1583743814966-8936f5b7be1a", false, true, "100% Algodão Heavyweight 280 GSM",
    "Modelagem boxy ampla com ombros deslocados, gola canelada reforçada de 3 cm e toque macio pré-encolhido.",
    "camiseta,tee,oversized,basica,preta,core", [["P", 3], ["M", 4], ["G", 3], ["GG", 2]]),
  p(2, "Graphic District", "Camisetas", 99.9, 129.9, "1576566588028-4147f3842f27", true, false, "100% Algodão Penteado 260 GSM • Silk Alta Definição",
    "Estampa tipográfica inspirada na arquitetura industrial urbana, com serigrafia de alta durabilidade.",
    "camiseta,estampada,graphic,district,tee,urbana", [["P", 2], ["M", 3], ["G", 2], ["GG", 2]]),
  p(3, "Heavyweight Blank", "Camisetas", 119.9, 149.9, "1521572163474-6864f9cf17ab", false, true, "100% Algodão Encorpado 310 GSM",
    "Nossa camiseta mais estruturada. Caimento impecável sem transparência, ideal para sobreposições.",
    "camiseta,blank,heavyweight,branca,offwhite,oversized", [["P", 3], ["M", 4], ["G", 4], ["GG", 3], ["XG", 1]]),
  p(4, "Boxy Essential", "Moletons", 219.9, 259.9, "1556821840-3a63f95609a7", true, true, "Moletom 3 Cabos Peluciado 420 GSM",
    "Hoodie com capuz duplo estruturado sem cordão, punhos canelados firmes e barra levemente encurtada.",
    "moletom,hoodie,boxy,capuz,casaco,frio", [["P", 1], ["M", 3], ["G", 2], ["GG", 1]]),
  p(5, "Zip Cargo Hoodie", "Moletons", 249.9, 299.9, "1578768079052-aa76e52ff62e", true, false, "Moletom 3 Cabos 400 GSM • Zíper Metálico YKK",
    "Moletom aberto com zíper tratorado, bolsos utilitários frontais e acabamento lavado.",
    "moletom,ziper,zip,cargo,hoodie,jaqueta", [["P", 0], ["M", 1], ["G", 1], ["GG", 1]]),
  p(6, "Cargo Utility", "Calças", 189.9, 229.9, "1624378439575-d8705ad7ae80", false, true, "Sarja Ripstop 100% Algodão",
    "Calça cargo com 6 bolsos funcionais, ajuste interno na barra e modelagem reta ampla.",
    "calca,cargo,utility,bolsos,sarja,ripstop", [["36", 1], ["38", 2], ["40", 2], ["42", 2], ["44", 1]]),
  p(7, "Wide Leg Denim", "Calças", 229.9, 279.9, "1541099649105-f69ad21f3246", true, false, "Denim 13 oz 100% Algodão",
    "Jeans wide leg de cintura média com lavagem estonada escura e caimento fluido sobre o tênis.",
    "calca,jeans,denim,wide leg,larga", [["36", 0], ["38", 1], ["40", 1], ["42", 1], ["44", 0]]),
  p(8, "6 Panel Urban", "Acessórios", 79.9, 99.9, "1588850561407-ed78c282e89b", false, false, "Brim Pesado Escovado • Fecho Strapback",
    "Boné 6 gomos de aba curva com bordado frontal minimalista em alto relevo e regulador metálico.",
    "bone,cap,6 panel,acessorio,urban", [["Único", 14]]),
  p(9, "Shoulder Bag Tech", "Acessórios", 89.9, 109.9, "1553062407-98eeb64c6a62", true, true, "Nylon Cordura Resistente à Água",
    "Bolsa transversal compacta com 3 compartimentos com zíper selado e alça regulável removível.",
    "shoulder bag,bolsa,bag,tech,acessorio", [["Único", 6]]),
  p(10, "Street Pack (3 pares)", "Acessórios", 49.9, 59.9, "1586350977771-b3b0abd50c82", false, false, "82% Algodão, 15% Poliamida, 3% Elastano",
    "Kit com 3 pares de meias cano alto caneladas (preto, off-white e cinza concreto) com sola atoalhada.",
    "meia,meias,pack,kit,acessorio,street", [["Único", 20]]),
];
