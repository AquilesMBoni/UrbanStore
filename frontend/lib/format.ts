const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export const formatarPreco = (valor: number) => moeda.format(Number(valor));

/** Minúsculas e sem acento, para a busca achar "calca" em "Calças". */
export function normalizar(texto: string) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

/** Máscara progressiva: (19) 99999-9999 ou (19) 3333-4444. */
export function mascaraTelefone(valor: string) {
  const dig = valor.replace(/\D/g, "").slice(0, 11);
  if (!dig) return "";
  if (dig.length <= 2) return `(${dig}`;
  const ddd = dig.slice(0, 2);
  const num = dig.slice(2);
  const tam = num.length > 8 ? 5 : 4;
  if (num.length <= tam) return `(${ddd}) ${num}`;
  return `(${ddd}) ${num.slice(0, tam)}-${num.slice(tam, tam + 4)}`;
}

export function mascaraCep(valor: string) {
  const dig = valor.replace(/\D/g, "").slice(0, 8);
  return dig.length <= 5 ? dig : `${dig.slice(0, 5)}-${dig.slice(5)}`;
}

/** Rola até uma seção respeitando a preferência de movimento reduzido. */
export function rolarPara(id: string) {
  const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById(id)?.scrollIntoView({ behavior: reduzir ? "auto" : "smooth", block: "start" });
}
