package br.com.urbanstore.loja.config;

import br.com.urbanstore.loja.model.Produto;
import br.com.urbanstore.loja.repository.ProdutoRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

/**
 * Popula o catálogo na primeira execução (os mesmos 10 produtos da versão em HTML,
 * agora com estoque por tamanho). Para recomeçar do zero, pare a API e apague backend/data/urbanstore.db.
 */
@Component
public class DadosIniciais implements CommandLineRunner {

    private static final String FOTO = "https://images.unsplash.com/photo-%s?auto=format&fit=crop&w=800&q=85";

    private record Tam(String rotulo, int estoque) {}

    private static Tam t(String rotulo, int estoque) {
        return new Tam(rotulo, estoque);
    }

    private final ProdutoRepository produtoRepository;

    public DadosIniciais(ProdutoRepository produtoRepository) {
        this.produtoRepository = produtoRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (produtoRepository.count() > 0) {
            return;
        }

        salvar(1, "Oversized Core", "Camisetas", "89.90", "119.90", "1583743814966-8936f5b7be1a", false, true,
                "100% Algodão Heavyweight 280 GSM",
                "Modelagem boxy ampla com ombros deslocados, gola canelada reforçada de 3 cm e toque macio pré-encolhido.",
                "camiseta,tee,oversized,basica,preta,core",
                t("P", 3), t("M", 4), t("G", 3), t("GG", 2));

        salvar(2, "Graphic District", "Camisetas", "99.90", "129.90", "1576566588028-4147f3842f27", true, false,
                "100% Algodão Penteado 260 GSM • Silk Alta Definição",
                "Estampa tipográfica inspirada na arquitetura industrial urbana, com serigrafia de alta durabilidade.",
                "camiseta,estampada,graphic,district,tee,urbana",
                t("P", 2), t("M", 3), t("G", 2), t("GG", 2));

        salvar(3, "Heavyweight Blank", "Camisetas", "119.90", "149.90", "1521572163474-6864f9cf17ab", false, true,
                "100% Algodão Encorpado 310 GSM",
                "Nossa camiseta mais estruturada. Caimento impecável sem transparência, ideal para sobreposições.",
                "camiseta,blank,heavyweight,branca,offwhite,oversized",
                t("P", 3), t("M", 4), t("G", 4), t("GG", 3), t("XG", 1));

        salvar(4, "Boxy Essential", "Moletons", "219.90", "259.90", "1556821840-3a63f95609a7", true, true,
                "Moletom 3 Cabos Peluciado 420 GSM",
                "Hoodie com capuz duplo estruturado sem cordão, punhos canelados firmes e barra levemente encurtada.",
                "moletom,hoodie,boxy,capuz,casaco,frio",
                t("P", 1), t("M", 3), t("G", 2), t("GG", 1));

        salvar(5, "Zip Cargo Hoodie", "Moletons", "249.90", "299.90", "1578768079052-aa76e52ff62e", true, false,
                "Moletom 3 Cabos 400 GSM • Zíper Metálico YKK",
                "Moletom aberto com zíper tratorado, bolsos utilitários frontais e acabamento lavado.",
                "moletom,ziper,zip,cargo,hoodie,jaqueta",
                t("P", 0), t("M", 1), t("G", 1), t("GG", 1));

        salvar(6, "Cargo Utility", "Calças", "189.90", "229.90", "1624378439575-d8705ad7ae80", false, true,
                "Sarja Ripstop 100% Algodão",
                "Calça cargo com 6 bolsos funcionais, ajuste interno na barra e modelagem reta ampla.",
                "calca,cargo,utility,bolsos,sarja,ripstop",
                t("36", 1), t("38", 2), t("40", 2), t("42", 2), t("44", 1));

        salvar(7, "Wide Leg Denim", "Calças", "229.90", "279.90", "1541099649105-f69ad21f3246", true, false,
                "Denim 13 oz 100% Algodão",
                "Jeans wide leg de cintura média com lavagem estonada escura e caimento fluido sobre o tênis.",
                "calca,jeans,denim,wide leg,larga",
                t("36", 0), t("38", 1), t("40", 1), t("42", 1), t("44", 0));

        salvar(8, "6 Panel Urban", "Acessórios", "79.90", "99.90", "1588850561407-ed78c282e89b", false, false,
                "Brim Pesado Escovado • Fecho Strapback",
                "Boné 6 gomos de aba curva com bordado frontal minimalista em alto relevo e regulador metálico.",
                "bone,cap,6 panel,acessorio,urban",
                t("Único", 14));

        salvar(9, "Shoulder Bag Tech", "Acessórios", "89.90", "109.90", "1553062407-98eeb64c6a62", true, true,
                "Nylon Cordura Resistente à Água",
                "Bolsa transversal compacta com 3 compartimentos com zíper selado e alça regulável removível.",
                "shoulder bag,bolsa,bag,tech,acessorio",
                t("Único", 6));

        salvar(10, "Street Pack (3 pares)", "Acessórios", "49.90", "59.90", "1586350977771-b3b0abd50c82", false, false,
                "82% Algodão, 15% Poliamida, 3% Elastano",
                "Kit com 3 pares de meias cano alto caneladas (preto, off-white e cinza concreto) com sola atoalhada.",
                "meia,meias,pack,kit,acessorio,street",
                t("Único", 20));
    }

    private void salvar(int ordem, String nome, String categoria, String preco, String precoOriginal,
                        String foto, boolean novo, boolean maisVendido, String material,
                        String descricao, String palavrasChave, Tam... tamanhos) {
        Produto p = new Produto();
        p.setNome(nome);
        p.setCategoria(categoria);
        p.setPreco(new BigDecimal(preco));
        p.setPrecoOriginal(new BigDecimal(precoOriginal));
        p.setImagemUrl(FOTO.formatted(foto));
        p.setNovo(novo);
        p.setMaisVendido(maisVendido);
        p.setMaterial(material);
        p.setDescricao(descricao);
        p.setPalavrasChave(palavrasChave);
        p.setAtivo(true);
        p.setOrdem(ordem);
        for (Tam tam : tamanhos) {
            p.adicionarTamanho(tam.rotulo(), tam.estoque());
        }
        produtoRepository.save(p);
    }
}
