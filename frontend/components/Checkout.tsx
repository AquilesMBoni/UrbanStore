"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import Painel from "./Painel";
import { useLoja } from "./LojaProvider";
import Preco from "./Preco";
import ResumoTotais from "./ResumoTotais";
import { api, ApiError } from "@/lib/api";
import { DEMO, criarPedidoDemo } from "@/lib/demo";
import { formatarPreco, mascaraCep, mascaraTelefone } from "@/lib/format";
import type { Pagamento, Pedido } from "@/lib/types";

const PAGAMENTOS: { valor: Pagamento; titulo: string; texto: string }[] = [
  { valor: "PIX", titulo: "PIX", texto: "Aprovação instantânea (sem cobrança real)" },
  { valor: "CARTAO", titulo: "Cartão de crédito", texto: "Até 6x sem juros (simulação, nenhum dado de cartão é pedido)" },
  { valor: "BOLETO", titulo: "Boleto bancário", texto: "Compensação em até 2 dias úteis (simulação)" },
];

const ROTULO_PAGAMENTO: Record<Pagamento, string> = { PIX: "PIX", CARTAO: "cartão de crédito", BOLETO: "boleto" };

const VAZIO = { nomeCliente: "", email: "", telefone: "", cep: "", endereco: "", bairro: "", cidade: "" };
type Campos = typeof VAZIO;
type Erros = Partial<Record<keyof Campos | "geral", string>>;

export default function Checkout() {
  const { checkoutAberto, fecharCheckout } = useLoja();
  return (
    <Painel aberto={checkoutAberto} onFechar={fecharCheckout} titulo="Finalizar pedido" lado="centro" classe="painel-checkout">
      {/* Montado só enquanto aberto: o formulário começa limpo a cada compra */}
      {checkoutAberto && <FormCheckout />}
    </Painel>
  );
}

function FormCheckout() {
  const { sacola, produtos, regras, cupom, limparSacola, fecharCheckout, mostrarAviso } = useLoja();
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  const [campos, setCampos] = useState<Campos>(VAZIO);
  const [pagamento, setPagamento] = useState<Pagamento>("PIX");
  const [erros, setErros] = useState<Erros>({});
  const [enviando, setEnviando] = useState(false);
  const [pedido, setPedido] = useState<Pedido | null>(null);

  const mudar = (campo: keyof Campos, valor: string) => {
    setCampos((c) => ({ ...c, [campo]: valor }));
    setErros((e) => ({ ...e, [campo]: undefined, geral: undefined }));
  };

  function validar(): Erros {
    const e: Erros = {};
    if (campos.nomeCliente.trim().length < 3) e.nomeCliente = "Informe seu nome completo.";
    if (!/^\S+@\S+\.\S+$/.test(campos.email.trim())) e.email = "Informe um e-mail válido.";
    if (!/^\(\d{2}\) \d{4,5}-\d{4}$/.test(campos.telefone)) e.telefone = "Informe o telefone com DDD, ex.: (19) 99999-9999.";
    if (!/^\d{5}-\d{3}$/.test(campos.cep)) e.cep = "Informe o CEP completo, ex.: 13000-000.";
    if (!campos.endereco.trim()) e.endereco = "Informe o endereço e o número.";
    if (!campos.bairro.trim()) e.bairro = "Informe o bairro.";
    if (!campos.cidade.trim()) e.cidade = "Informe a cidade e o estado.";
    return e;
  }

  async function enviar(ev: FormEvent) {
    ev.preventDefault();
    const encontrados = validar();
    setErros(encontrados);
    const primeiro = Object.keys(encontrados)[0];
    if (primeiro) {
      formRef.current?.querySelector<HTMLElement>(`[name="${primeiro}"]`)?.focus();
      return;
    }

    setEnviando(true);
    try {
      const criado = DEMO
        ? await criarPedidoDemo({ nomeCliente: campos.nomeCliente.trim(), pagamento, itens: sacola }, produtos, regras, cupom)
        : await api<Pedido>("/api/pedidos", {
            method: "POST",
            body: {
              ...campos,
              nomeCliente: campos.nomeCliente.trim(),
              email: campos.email.trim(),
              pagamento,
              cupom: cupom?.codigo ?? null,
              itens: sacola,
            },
          });
      setPedido(criado);
      limparSacola();
      if (!DEMO) router.refresh(); // busca o catálogo de novo, já com o estoque atualizado
    } catch (e) {
      if (e instanceof ApiError) {
        setErros({ ...(e.campos as Erros), geral: e.message });
        if (e.status === 409 || e.status === 404) router.refresh(); // estoque mudou: atualiza as peças
      } else {
        setErros({ geral: "Algo deu errado. Tente novamente." });
      }
    } finally {
      setEnviando(false);
    }
  }

  // ---------- Tela de sucesso ----------
  if (pedido) {
    return (
      <div className="sucesso">
        <div className="sucesso-selo" aria-hidden="true">✓</div>
        <span className="kicker">{DEMO ? "PEDIDO SIMULADO COM SUCESSO" : "PEDIDO REGISTRADO COM SUCESSO"}</span>
        <h2 className="sucesso-codigo">#{pedido.codigo}</h2>
        <p className="sucesso-texto">
          Obrigado, {pedido.nomeCliente.split(" ")[0]}! Seu pedido de {formatarPreco(pedido.total)} via{" "}
          {ROTULO_PAGAMENTO[pedido.pagamento]}{" "}
          {DEMO
            ? "foi simulado. Na versão completa, a API Spring Boot grava o pedido e baixa o estoque no SQLite."
            : "foi gravado e o estoque das peças já foi atualizado."}{" "}
          Este é um projeto demonstrativo: nenhuma cobrança real foi feita.
        </p>
        <ul className="sucesso-itens">
          {pedido.itens.map((i, k) => (
            <li key={k}>
              <span>{i.nomeProduto} • {i.tamanho} × {i.quantidade}</span>
              <span>{formatarPreco(i.precoUnitario * i.quantidade)}</span>
            </li>
          ))}
        </ul>
        <button type="button" className="btn btn-escuro btn-grande" onClick={() => { fecharCheckout(); mostrarAviso("Obrigado pela compra!"); }}>
          CONTINUAR NAVEGANDO
        </button>
      </div>
    );
  }

  // ---------- Formulário ----------
  const campo = (nome: keyof Campos, rotulo: string, extra: { type?: string; placeholder?: string; autoComplete?: string; mascara?: (v: string) => string; maxLength?: number; inputMode?: "numeric" | "tel" | "email" | "text" } = {}) => (
    <div className="campo">
      <label htmlFor={`chk-${nome}`}>{rotulo} *</label>
      <input
        id={`chk-${nome}`}
        name={nome}
        type={extra.type ?? "text"}
        placeholder={extra.placeholder}
        autoComplete={extra.autoComplete}
        inputMode={extra.inputMode}
        maxLength={extra.maxLength}
        value={campos[nome]}
        aria-invalid={erros[nome] ? true : undefined}
        aria-describedby={erros[nome] ? `erro-${nome}` : undefined}
        onChange={(e) => mudar(nome, extra.mascara ? extra.mascara(e.target.value) : e.target.value)}
      />
      {erros[nome] && <span className="campo-erro" id={`erro-${nome}`}>{erros[nome]}</span>}
    </div>
  );

  return (
    <form className="checkout" onSubmit={enviar} noValidate ref={formRef}>
      <header className="checkout-topo">
        <span className="kicker">CHECKOUT DEMONSTRATIVO</span>
        <h2 className="checkout-titulo">FINALIZAR PEDIDO</h2>
      </header>

      <div className="checkout-colunas">
        <div>
          <h3 className="checkout-sub">1. DADOS DE ENTREGA (FICTÍCIOS)</h3>
          <div className="checkout-grade">
            <div className="span-2">{campo("nomeCliente", "Nome completo", { placeholder: "Ex: Lucas Andrade", autoComplete: "name" })}</div>
            {campo("email", "E-mail", { type: "email", placeholder: "voce@exemplo.com", autoComplete: "email", inputMode: "email" })}
            {campo("telefone", "Telefone / WhatsApp", { type: "tel", placeholder: "(19) 99999-9999", autoComplete: "tel", mascara: mascaraTelefone, maxLength: 15, inputMode: "tel" })}
            {campo("cep", "CEP", { placeholder: "13000-000", autoComplete: "postal-code", mascara: mascaraCep, maxLength: 9, inputMode: "numeric" })}
            {campo("endereco", "Endereço e número", { placeholder: "Rua Exemplo, 120", autoComplete: "street-address" })}
            {campo("bairro", "Bairro", { placeholder: "Centro" })}
            {campo("cidade", "Cidade / UF", { placeholder: "Campinas / SP", autoComplete: "address-level2" })}
          </div>

          <h3 className="checkout-sub">2. FORMA DE PAGAMENTO (SIMULAÇÃO)</h3>
          <fieldset className="pagamentos">
            <legend className="sr-only">Forma de pagamento</legend>
            {PAGAMENTOS.map((p) => (
              <label className={`pagamento ${pagamento === p.valor ? "is-ativo" : ""}`} key={p.valor}>
                <input type="radio" name="pagamento" value={p.valor} checked={pagamento === p.valor} onChange={() => setPagamento(p.valor)} />
                <span><strong>{p.titulo}</strong> — {p.texto}</span>
              </label>
            ))}
          </fieldset>
        </div>

        <aside className="resumo" aria-label="Resumo do pedido">
          <h3 className="checkout-sub">RESUMO DO PEDIDO</h3>
          <ul className="resumo-itens">
            {sacola.map((item) => {
              const produto = produtos.find((p) => p.id === item.produtoId);
              if (!produto) return null;
              return (
                <li key={`${item.produtoId}:${item.tamanho}`}>
                  <span><strong>{produto.nome}</strong><br /><small>Tam: {item.tamanho} × {item.quantidade}</small></span>
                  <Preco atual={produto.preco * item.quantidade} original={produto.precoOriginal === null ? null : produto.precoOriginal * item.quantidade} />
                </li>
              );
            })}
          </ul>
          <ResumoTotais rotuloTotal="TOTAL FINAL" />

          {erros.geral && <p className="checkout-erro" role="alert">{erros.geral}</p>}

          <button type="submit" className="btn btn-lima btn-grande btn-bloco" disabled={enviando}>
            {enviando ? "ENVIANDO..." : "CONCLUIR PEDIDO"}
          </button>
          <p className="checkout-nota">Aviso: este checkout é demonstrativo. Nenhuma cobrança será realizada.</p>
        </aside>
      </div>
    </form>
  );
}
