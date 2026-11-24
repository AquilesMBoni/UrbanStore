"use client";

import { useLoja } from "./LojaProvider";
import Preco from "./Preco";
import { formatarPreco } from "@/lib/format";

/** Subtotal, cupom, frete e total da sacola, mostrando o que foi economizado. Usado na sacola e no checkout. */
export default function ResumoTotais({ rotuloTotal = "TOTAL" }: { rotuloTotal?: string }) {
  const { totais, cupom } = useLoja();
  const comCupom = totais.desconto > 0 && cupom !== null;

  return (
    <dl className="totais">
      <div>
        <dt>Subtotal</dt>
        <dd><Preco atual={totais.subtotal} original={totais.subtotalOriginal} /></dd>
      </div>
      {comCupom && (
        <div className="totais-desconto">
          <dt>Cupom {cupom.codigo}</dt>
          <dd>- {formatarPreco(totais.desconto)}</dd>
        </div>
      )}
      <div>
        <dt>Frete</dt>
        <dd>{totais.freteGratis ? "GRÁTIS" : formatarPreco(totais.frete)}</dd>
      </div>
      <div className="totais-final">
        <dt>{rotuloTotal}</dt>
        <dd><Preco atual={totais.total} original={comCupom ? totais.subtotal + totais.frete : null} /></dd>
      </div>
      {totais.economia > 0 && (
        <div className="totais-economia">
          <dt>Você economiza</dt>
          <dd>{formatarPreco(totais.economia)}</dd>
        </div>
      )}
    </dl>
  );
}
