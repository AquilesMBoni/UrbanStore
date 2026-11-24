package br.com.urbanstore.loja.dto;

import java.math.BigDecimal;

/** Regras que o site precisa conhecer para mostrar frete e cupom promocional. */
public record LojaResponse(
        BigDecimal freteGratisAcima,
        BigDecimal freteFixo,
        int limitePorItem,
        String cupomPromocional,
        int cupomPercentual
) {}
