package br.com.urbanstore.loja.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.List;

/** Pedido enviado pelo checkout. Preços e totais NÃO vêm do navegador: o servidor recalcula. */
public record PedidoRequest(
        @NotBlank(message = "Informe seu nome completo")
        @Size(min = 3, max = 80, message = "O nome deve ter entre 3 e 80 caracteres")
        String nomeCliente,
        @NotBlank(message = "Informe seu e-mail")
        @Email(message = "Informe um e-mail válido")
        @Size(max = 120, message = "E-mail muito longo")
        String email,
        @NotBlank(message = "Informe seu telefone")
        @Pattern(regexp = "^\\(\\d{2}\\) \\d{4,5}-\\d{4}$", message = "Telefone no formato (19) 99999-9999")
        String telefone,
        @NotBlank(message = "Informe o CEP")
        @Pattern(regexp = "^\\d{5}-\\d{3}$", message = "CEP no formato 13000-000")
        String cep,
        @NotBlank(message = "Informe o endereço e o número")
        @Size(max = 120, message = "Endereço muito longo")
        String endereco,
        @NotBlank(message = "Informe o bairro")
        @Size(max = 80, message = "Bairro muito longo")
        String bairro,
        @NotBlank(message = "Informe a cidade e o estado")
        @Size(max = 80, message = "Cidade muito longa")
        String cidade,
        @NotBlank(message = "Escolha a forma de pagamento")
        @Pattern(regexp = "^(PIX|CARTAO|BOLETO)$", message = "Forma de pagamento inválida")
        String pagamento,
        @Size(max = 30, message = "Cupom inválido ou expirado.")
        String cupom,
        @NotEmpty(message = "Sua sacola está vazia")
        @Valid
        List<ItemPedidoRequest> itens
) {}
