package br.com.urbanstore.loja.config;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;

/** Teste simples das regras de frete e cupom (não sobe o Spring, roda em milissegundos). */
class RegrasLojaTest {

    private final RegrasLoja regras =
            new RegrasLoja(new BigDecimal("299.00"), new BigDecimal("19.90"), "URBAN10", 10, new BigDecimal("50.00"));

    @Test
    void freteGratisSoAPartirDoValorMinimo() {
        assertThat(regras.calcularFrete(new BigDecimal("298.90"))).isEqualByComparingTo("19.90");
        assertThat(regras.calcularFrete(new BigDecimal("299.00"))).isEqualByComparingTo("0");
    }

    @Test
    void sacolaVaziaNaoPagaFrete() {
        assertThat(regras.calcularFrete(BigDecimal.ZERO)).isEqualByComparingTo("0");
    }

    @Test
    void cupomDaDezPorCentoLimitadoACinquentaReais() {
        RegrasLoja.Cupom cupom = regras.buscarCupom("urban10").orElseThrow();
        assertThat(regras.calcularDesconto(new BigDecimal("200.00"), cupom)).isEqualByComparingTo("20.00");
        assertThat(regras.calcularDesconto(new BigDecimal("1000.00"), cupom)).isEqualByComparingTo("50.00");
    }

    @Test
    void cupomInexistenteEhRejeitado() {
        assertThat(regras.buscarCupom("XYZ")).isEmpty();
        assertThat(regras.buscarCupom("  ")).isEmpty();
    }
}
