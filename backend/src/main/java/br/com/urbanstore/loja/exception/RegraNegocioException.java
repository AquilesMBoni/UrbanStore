package br.com.urbanstore.loja.exception;

/** Pedido válido no formato, mas que quebra uma regra da loja (ex.: estoque) → HTTP 409. */
public class RegraNegocioException extends RuntimeException {
    public RegraNegocioException(String mensagem) {
        super(mensagem);
    }
}
