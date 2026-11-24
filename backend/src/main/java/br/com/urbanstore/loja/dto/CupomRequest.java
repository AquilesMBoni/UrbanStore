package br.com.urbanstore.loja.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CupomRequest(
        @NotBlank(message = "Digite um código de cupom")
        @Size(max = 30, message = "Cupom inválido ou expirado.")
        String codigo
) {}
