package br.com.urbanstore.loja.dto;

import java.util.Map;

/** Formato único de erro devolvido pela API: { mensagem, campos } */
public record ErroResponse(String mensagem, Map<String, String> campos) {

    public ErroResponse(String mensagem) {
        this(mensagem, Map.of());
    }
}
