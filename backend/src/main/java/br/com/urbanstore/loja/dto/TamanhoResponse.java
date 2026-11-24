package br.com.urbanstore.loja.dto;

import br.com.urbanstore.loja.model.ProdutoTamanho;

public record TamanhoResponse(String rotulo, int estoque) {

    public static TamanhoResponse de(ProdutoTamanho t) {
        return new TamanhoResponse(t.getRotulo(), t.getEstoque());
    }
}
