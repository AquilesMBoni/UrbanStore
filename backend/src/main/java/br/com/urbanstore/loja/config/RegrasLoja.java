package br.com.urbanstore.loja.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Optional;

/**
 * Regras comerciais da loja (frete e cupom). Ficam num só lugar: o site mostra o
 * que a API informa e o fechamento do pedido recalcula tudo aqui, sem confiar no navegador.
 */
@Component
public class RegrasLoja {

    /** Máximo de unidades de um mesmo tamanho por pedido. */
    public static final int LIMITE_POR_ITEM = 10;

    public record Cupom(String codigo, int percentual, BigDecimal descontoMaximo) {}

    private final BigDecimal freteGratisAcima;
    private final BigDecimal freteFixo;
    private final Cupom cupomPromocional;

    public RegrasLoja(@Value("${urban.loja.frete-gratis-acima}") BigDecimal freteGratisAcima,
                      @Value("${urban.loja.frete-fixo}") BigDecimal freteFixo,
                      @Value("${urban.loja.cupom.codigo}") String codigoCupom,
                      @Value("${urban.loja.cupom.percentual}") int percentualCupom,
                      @Value("${urban.loja.cupom.desconto-maximo}") BigDecimal descontoMaximoCupom) {
        this.freteGratisAcima = freteGratisAcima;
        this.freteFixo = freteFixo;
        this.cupomPromocional = new Cupom(codigoCupom.trim().toUpperCase(), percentualCupom, descontoMaximoCupom);
    }

    public Optional<Cupom> buscarCupom(String codigo) {
        if (codigo == null || codigo.isBlank()) {
            return Optional.empty();
        }
        boolean confere = cupomPromocional.codigo().equalsIgnoreCase(codigo.trim());
        return confere ? Optional.of(cupomPromocional) : Optional.empty();
    }

    /** Percentual do subtotal, limitado ao desconto máximo do cupom. */
    public BigDecimal calcularDesconto(BigDecimal subtotal, Cupom aplicado) {
        if (aplicado == null || subtotal.signum() <= 0) {
            return BigDecimal.ZERO.setScale(2);
        }
        BigDecimal bruto = subtotal
                .multiply(BigDecimal.valueOf(aplicado.percentual()))
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        return bruto.min(aplicado.descontoMaximo()).setScale(2, RoundingMode.HALF_UP);
    }

    /** O frete grátis é avaliado sobre o subtotal, antes do cupom. */
    public BigDecimal calcularFrete(BigDecimal subtotal) {
        if (subtotal.signum() <= 0 || subtotal.compareTo(freteGratisAcima) >= 0) {
            return BigDecimal.ZERO.setScale(2);
        }
        return freteFixo.setScale(2, RoundingMode.HALF_UP);
    }

    public BigDecimal getFreteGratisAcima() { return freteGratisAcima; }
    public BigDecimal getFreteFixo() { return freteFixo; }
    public Cupom getCupomPromocional() { return cupomPromocional; }
}
