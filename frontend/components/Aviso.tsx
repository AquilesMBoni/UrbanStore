"use client";

import { useLoja } from "./LojaProvider";

/** Mensagem rápida no canto da tela ("Item adicionado à sacola"). */
export default function Aviso() {
  const { aviso, abrirSacola, fecharProduto } = useLoja();
  return (
    <div className={`toast ${aviso ? "is-visivel" : ""}`} role="status" aria-live="polite">
      {aviso && (
        <>
          <span>{aviso}</span>
          <button type="button" className="btn btn-lima btn-pequeno" onClick={() => { fecharProduto(); abrirSacola(); }}>
            Ver Bag
          </button>
        </>
      )}
    </div>
  );
}
