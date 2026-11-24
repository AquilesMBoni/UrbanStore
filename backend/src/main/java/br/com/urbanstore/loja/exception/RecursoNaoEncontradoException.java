package br.com.urbanstore.loja.exception;

/** Lançada quando um id não existe no banco → HTTP 404. */
public class RecursoNaoEncontradoException extends RuntimeException {
    public RecursoNaoEncontradoException(String mensagem) {
        super(mensagem);
    }
}
