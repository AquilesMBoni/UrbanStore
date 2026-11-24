package br.com.urbanstore.loja.dto;

import br.com.urbanstore.loja.model.ItemPedido;

import java.math.BigDecimal;

public record ItemPedidoResponse(String nomeProduto, String tamanho, int quantidade, BigDecimal precoUnitario) {

    public static ItemPedidoResponse de(ItemPedido i) {
        return new ItemPedidoResponse(i.getNomeProduto(), i.getTamanho(), i.getQuantidade(), i.getPrecoUnitario());
    }
}
