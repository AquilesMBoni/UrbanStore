package br.com.urbanstore.loja.dto;

import br.com.urbanstore.loja.model.Pedido;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record PedidoResponse(
        String codigo,
        String nomeCliente,
        String pagamento,
        String cupom,
        BigDecimal subtotal,
        BigDecimal desconto,
        BigDecimal frete,
        BigDecimal total,
        String status,
        LocalDateTime criadoEm,
        List<ItemPedidoResponse> itens
) {
    public static PedidoResponse de(Pedido p) {
        return new PedidoResponse(
                p.getCodigo(), p.getNomeCliente(), p.getPagamento(), p.getCupom(),
                p.getSubtotal(), p.getDesconto(), p.getFrete(), p.getTotal(),
                p.getStatus().name(), p.getCriadoEm(),
                p.getItens().stream().map(ItemPedidoResponse::de).toList());
    }
}
