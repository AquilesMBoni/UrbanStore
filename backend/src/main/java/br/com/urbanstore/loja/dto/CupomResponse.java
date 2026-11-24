package br.com.urbanstore.loja.dto;

import br.com.urbanstore.loja.config.RegrasLoja;

import java.math.BigDecimal;

public record CupomResponse(String codigo, int percentual, BigDecimal descontoMaximo) {

    public static CupomResponse de(RegrasLoja.Cupom c) {
        return new CupomResponse(c.codigo(), c.percentual(), c.descontoMaximo());
    }
}
