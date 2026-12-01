"use client";

import {
  createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode,
} from "react";
import { api } from "@/lib/api";
import { DEMO, validarCupomDemo } from "@/lib/demo";
import { formatarPreco } from "@/lib/format";
import { montarLook, type Look } from "@/lib/looks";
import { ajustarAoEstoque, calcularTotais, estoqueDoTamanho, limiteDoTamanho } from "@/lib/sacola";
import type { Cupom, ItemSacola, Produto, Regras, Totais } from "@/lib/types";

const CHAVE_STORAGE = "urbanStoreSacolaV2";

export type Ordenacao = "destaques" | "recentes" | "menor-preco" | "maior-preco" | "maior-desconto";

export type Filtros = {
  categoria: string; // "Todas" ou o nome da categoria
  busca: string;
  somenteNovos: boolean;
  min: number | null;
  max: number | null;
  ordem: Ordenacao;
};

export const filtrosIniciais: Filtros = {
  categoria: "Todas", busca: "", somenteNovos: false, min: null, max: null, ordem: "destaques",
};

type Retorno = { ok: boolean; mensagem: string };

type Loja = {
  produtos: Produto[];
  regras: Regras;
  offline: boolean;

  sacola: ItemSacola[];
  cupom: Cupom | null;
  totais: Totais;
  adicionar: (produtoId: number, tamanho: string, quantidade: number) => Retorno;
  /** Põe todas as peças disponíveis de um look na sacola, de uma vez. */
  adicionarLook: (look: Look) => Retorno;
  alterarQuantidade: (produtoId: number, tamanho: string, delta: number) => void;
  remover: (produtoId: number, tamanho: string) => void;
  aplicarCupom: (codigo: string) => Promise<Retorno>;
  removerCupom: () => void;
  limparSacola: () => void;

  filtros: Filtros;
  setFiltros: (parcial: Partial<Filtros>) => void;
  limparFiltros: () => void;
  irParaCategoria: (categoria: string) => void;

  produtoAberto: Produto | null;
  abrirProduto: (id: number) => void;
  fecharProduto: () => void;
  sacolaAberta: boolean;
  abrirSacola: () => void;
  fecharSacola: () => void;
  checkoutAberto: boolean;
  abrirCheckout: () => void;
  fecharCheckout: () => void;

  aviso: string | null;
  mostrarAviso: (mensagem: string) => void;
};

const Contexto = createContext<Loja | null>(null);

export function useLoja() {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error("useLoja precisa estar dentro do LojaProvider");
  return ctx;
}

type Props = { produtos: Produto[]; regras: Regras; offline: boolean; children: ReactNode };

export default function LojaProvider({ produtos, regras, offline, children }: Props) {
  const [sacola, setSacola] = useState<ItemSacola[]>([]);
  const [cupom, setCupom] = useState<Cupom | null>(null);
  const [hidratado, setHidratado] = useState(false);
  const [filtros, setFiltrosEstado] = useState<Filtros>(filtrosIniciais);
  const [produtoId, setProdutoId] = useState<number | null>(null);
  const [sacolaAberta, setSacolaAberta] = useState(false);
  const [checkoutAberto, setCheckoutAberto] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const temporizador = useRef<number>(0);

  // ---- Sacola: lê do navegador só depois de montar (evita diferença entre servidor e cliente) ----
  useEffect(() => {
    try {
      const bruto = localStorage.getItem(CHAVE_STORAGE);
      if (bruto) {
        const dados = JSON.parse(bruto);
        if (Array.isArray(dados.itens)) {
          const validos = (dados.itens as ItemSacola[]).filter(
            (i) => Number.isInteger(i?.produtoId) && typeof i?.tamanho === "string" && Number.isInteger(i?.quantidade) && i.quantidade > 0,
          );
          setSacola(validos);
        }
        const c = dados.cupom;
        if (c && typeof c.codigo === "string" && typeof c.percentual === "number" && typeof c.descontoMaximo === "number") {
          setCupom(c);
        }
      }
    } catch {
      // storage indisponível ou JSON corrompido: começa com a sacola vazia
    }
    setHidratado(true);
  }, []);

  useEffect(() => {
    if (!hidratado) return;
    try {
      localStorage.setItem(CHAVE_STORAGE, JSON.stringify({ itens: sacola, cupom: sacola.length ? cupom : null }));
    } catch {
      // sem storage: a sacola vale só durante esta visita
    }
  }, [sacola, cupom, hidratado]);

  // Quando o estoque muda (ex.: depois de uma compra), a sacola se ajusta sozinha
  useEffect(() => {
    if (!hidratado) return;
    setSacola((atual) => ajustarAoEstoque(atual, produtos, regras));
  }, [produtos, regras, hidratado]);

  useEffect(() => {
    if (hidratado && sacola.length === 0 && cupom) setCupom(null);
  }, [hidratado, sacola.length, cupom]);

  // ---- Aba de vendas: o link #produto-6 abre direto a peça ----
  useEffect(() => {
    const abrirDoHash = () => {
      const m = /^#produto-(\d+)$/.exec(window.location.hash);
      if (m) setProdutoId(Number(m[1]));
    };
    abrirDoHash();
    window.addEventListener("hashchange", abrirDoHash);
    return () => window.removeEventListener("hashchange", abrirDoHash);
  }, []);

  const produtoAberto = produtos.find((p) => p.id === produtoId) ?? null;

  const abrirProduto = useCallback((id: number) => {
    setProdutoId(id);
    window.history.replaceState(null, "", `#produto-${id}`);
  }, []);

  const fecharProduto = useCallback(() => {
    setProdutoId(null);
    if (window.location.hash.startsWith("#produto-")) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }, []);

  // Trava a rolagem da página enquanto algum painel está aberto
  const algumAberto = produtoAberto !== null || sacolaAberta || checkoutAberto;
  useEffect(() => {
    document.body.style.overflow = algumAberto ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [algumAberto]);

  const mostrarAviso = useCallback((mensagem: string) => {
    setAviso(mensagem);
    window.clearTimeout(temporizador.current);
    temporizador.current = window.setTimeout(() => setAviso(null), 3200);
  }, []);

  // ---- Operações da sacola ----
  const adicionar = (id: number, tamanho: string, quantidade: number): Retorno => {
    const produto = produtos.find((p) => p.id === id);
    if (!produto) return { ok: false, mensagem: "Produto indisponível." };

    const limite = limiteDoTamanho(produto, tamanho, regras);
    if (estoqueDoTamanho(produto, tamanho) <= 0) {
      return { ok: false, mensagem: `O tamanho ${tamanho} está esgotado.` };
    }
    const naSacola = sacola.find((i) => i.produtoId === id && i.tamanho === tamanho)?.quantidade ?? 0;
    if (naSacola + quantidade > limite) {
      return {
        ok: false,
        mensagem: naSacola >= limite
          ? `Você já tem na sacola o máximo disponível deste tamanho (${limite}).`
          : `Só dá para levar mais ${limite - naSacola} un. deste tamanho.`,
      };
    }

    setSacola((s) => {
      const i = s.findIndex((x) => x.produtoId === id && x.tamanho === tamanho);
      if (i >= 0) return s.map((x, k) => (k === i ? { ...x, quantidade: x.quantidade + quantidade } : x));
      return [...s, { produtoId: id, tamanho, quantidade }];
    });
    return { ok: true, mensagem: `${produto.nome} (${tamanho}) adicionado à sacola.` };
  };

  const adicionarLook = (look: Look): Retorno => {
    const { pecas, esgotadas } = montarLook(look, produtos);
    if (pecas.length === 0) return { ok: false, mensagem: `Todas as peças do look ${look.nome} estão esgotadas.` };

    // Só entra o que ainda cabe (estoque e limite por pedido, contando o que já está na sacola)
    const novas: ItemSacola[] = [];
    for (const { produto, tamanho } of pecas) {
      const limite = limiteDoTamanho(produto, tamanho, regras);
      const naSacola = sacola.find((i) => i.produtoId === produto.id && i.tamanho === tamanho)?.quantidade ?? 0;
      if (naSacola + 1 <= limite) novas.push({ produtoId: produto.id, tamanho, quantidade: 1 });
    }
    if (novas.length === 0) return { ok: false, mensagem: `As peças do look ${look.nome} já estão na sua sacola.` };

    setSacola((s) =>
      novas.reduce((atual, nova) => {
        const i = atual.findIndex((x) => x.produtoId === nova.produtoId && x.tamanho === nova.tamanho);
        return i >= 0
          ? atual.map((x, k) => (k === i ? { ...x, quantidade: x.quantidade + 1 } : x))
          : [...atual, nova];
      }, s),
    );

    let mensagem = `Look ${look.nome} montado: ${novas.length} ${novas.length === 1 ? "peça" : "peças"} na Urban Bag.`;
    if (esgotadas.length > 0) mensagem += ` Esgotado: ${esgotadas.join(", ")}.`;
    return { ok: true, mensagem };
  };

  const alterarQuantidade = (id: number, tamanho: string, delta: number) => {
    const produto = produtos.find((p) => p.id === id);
    const limite = limiteDoTamanho(produto, tamanho, regras);
    setSacola((s) =>
      s.flatMap((item) => {
        if (item.produtoId !== id || item.tamanho !== tamanho) return [item];
        const proxima = item.quantidade + delta;
        if (proxima <= 0) return [];
        if (proxima > limite) return [item];
        return [{ ...item, quantidade: proxima }];
      }),
    );
  };

  const remover = (id: number, tamanho: string) =>
    setSacola((s) => s.filter((i) => !(i.produtoId === id && i.tamanho === tamanho)));

  const limparSacola = () => {
    setSacola([]);
    setCupom(null);
  };

  const aplicarCupom = async (codigo: string): Promise<Retorno> => {
    const c = codigo.trim().toUpperCase();
    if (sacola.length === 0) return { ok: false, mensagem: "Adicione itens à sacola antes de aplicar um cupom." };
    if (!c) return { ok: false, mensagem: "Digite um código de cupom." };
    if (cupom?.codigo === c) return { ok: false, mensagem: "Este cupom já está aplicado." };
    try {
      const valido = DEMO
        ? await validarCupomDemo(c, regras)
        : await api<Cupom>("/api/cupons/validar", { method: "POST", body: { codigo: c } });
      setCupom(valido);
      return {
        ok: true,
        mensagem: `Cupom ${valido.codigo} aplicado (${valido.percentual}% OFF até ${formatarPreco(valido.descontoMaximo)}).`,
      };
    } catch (e) {
      return { ok: false, mensagem: e instanceof Error ? e.message : "Não foi possível validar o cupom." };
    }
  };

  // ---- Filtros do catálogo ----
  const setFiltros = (parcial: Partial<Filtros>) => setFiltrosEstado((f) => ({ ...f, ...parcial }));
  const limparFiltros = () => setFiltrosEstado(filtrosIniciais);
  const irParaCategoria = (categoria: string) => {
    setFiltrosEstado((f) => ({ ...f, categoria }));
    document.getElementById("catalogo")?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };

  const totais = calcularTotais(sacola, produtos, regras, cupom);

  const valor: Loja = {
    produtos, regras, offline,
    sacola, cupom, totais, adicionar, adicionarLook, alterarQuantidade, remover, aplicarCupom,
    removerCupom: () => setCupom(null), limparSacola,
    filtros, setFiltros, limparFiltros, irParaCategoria,
    produtoAberto, abrirProduto, fecharProduto,
    sacolaAberta, abrirSacola: () => setSacolaAberta(true), fecharSacola: () => setSacolaAberta(false),
    checkoutAberto,
    abrirCheckout: () => {
      if (sacola.length > 0) setCheckoutAberto(true);
    },
    fecharCheckout: () => setCheckoutAberto(false),
    aviso, mostrarAviso,
  };

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}
