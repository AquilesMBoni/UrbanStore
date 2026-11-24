package br.com.urbanstore.loja.dto;

import br.com.urbanstore.loja.model.Produto;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Arrays;
import java.util.List;

public record ProdutoResponse(
        Long id,
        String nome,
        String categoria,
        String descricao,
        String material,
        BigDecimal preco,
        BigDecimal precoOriginal,
        int percentualDesconto,
        String imagemUrl,
        boolean novo,
        boolean maisVendido,
        List<String> palavrasChave,
        int estoqueTotal,
        List<TamanhoResponse> tamanhos,
        int ordem
) {
    public static ProdutoResponse de(Produto p) {
        List<String> palavras = p.getPalavrasChave() == null || p.getPalavrasChave().isBlank()
                ? List.of()
                : Arrays.stream(p.getPalavrasChave().split(",")).map(String::trim).filter(s -> !s.isEmpty()).toList();

        return new ProdutoResponse(
                p.getId(), p.getNome(), p.getCategoria(), p.getDescricao(), p.getMaterial(),
                p.getPreco(), p.getPrecoOriginal(), percentual(p),
                p.getImagemUrl(), p.isNovo(), p.isMaisVendido(), palavras,
                p.getEstoqueTotal(),
                p.getTamanhos().stream().map(TamanhoResponse::de).toList(),
                p.getOrdem());
    }

    private static int percentual(Produto p) {
        BigDecimal original = p.getPrecoOriginal();
        if (original == null || original.compareTo(p.getPreco()) <= 0) {
            return 0;
        }
        return original.subtract(p.getPreco())
                .multiply(BigDecimal.valueOf(100))
                .divide(original, 0, RoundingMode.HALF_UP)
                .intValue();
    }
}
