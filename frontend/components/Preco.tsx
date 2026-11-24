import { formatarPreco } from "@/lib/format";

/**
 * Preço com desconto: o valor "de" aparece riscado e esmaecido ao lado do valor "por".
 * Sem desconto (original ausente ou igual), mostra só o preço.
 */
export default function Preco({ atual, original, className = "" }: { atual: number; original?: number | null; className?: string }) {
  const temDesconto = original != null && original > atual;
  return (
    <span className={`preco ${className}`.trim()}>
      {temDesconto && (
        <>
          <span className="sr-only">De </span>
          <s className="preco-de">{formatarPreco(original)}</s>
          <span className="sr-only"> por </span>
        </>
      )}
      <strong className="preco-por">{formatarPreco(atual)}</strong>
    </span>
  );
}
