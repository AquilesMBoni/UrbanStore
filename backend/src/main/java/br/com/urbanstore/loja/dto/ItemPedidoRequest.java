package br.com.urbanstore.loja.dto;

import br.com.urbanstore.loja.config.RegrasLoja;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ItemPedidoRequest(
        @NotNull(message = "Produto inválido")
        Long produtoId,
        @NotBlank(message = "Escolha um tamanho")
        String tamanho,
        @Min(value = 1, message = "A quantidade mínima é 1")
        @Max(value = RegrasLoja.LIMITE_POR_ITEM, message = "Quantidade acima do limite por item")
        int quantidade
) {}
