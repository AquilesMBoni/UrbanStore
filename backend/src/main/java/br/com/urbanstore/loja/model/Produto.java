package br.com.urbanstore.loja.model;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

/** Uma peça do catálogo (camiseta, moletom, calça, acessório...). */
@Entity
@Table(name = "produto")
public class Produto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nome;
    private String categoria;
    private String descricao;
    private String material;
    private BigDecimal preco;
    private BigDecimal precoOriginal;
    private String imagemUrl;
    private boolean novo;
    private boolean maisVendido;
    /** Palavras para a busca do site, separadas por vírgula. */
    private String palavrasChave;
    private boolean ativo = true;
    private int ordem;

    @OneToMany(mappedBy = "produto", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @OrderBy("ordem ASC")
    private List<ProdutoTamanho> tamanhos = new ArrayList<>();

    public void adicionarTamanho(String rotulo, int estoque) {
        ProdutoTamanho t = new ProdutoTamanho();
        t.setProduto(this);
        t.setRotulo(rotulo);
        t.setEstoque(estoque);
        t.setOrdem(tamanhos.size() + 1);
        tamanhos.add(t);
    }

    public int getEstoqueTotal() {
        return tamanhos.stream().mapToInt(ProdutoTamanho::getEstoque).sum();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public String getCategoria() { return categoria; }
    public void setCategoria(String categoria) { this.categoria = categoria; }
    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }
    public String getMaterial() { return material; }
    public void setMaterial(String material) { this.material = material; }
    public BigDecimal getPreco() { return preco; }
    public void setPreco(BigDecimal preco) { this.preco = preco; }
    public BigDecimal getPrecoOriginal() { return precoOriginal; }
    public void setPrecoOriginal(BigDecimal precoOriginal) { this.precoOriginal = precoOriginal; }
    public String getImagemUrl() { return imagemUrl; }
    public void setImagemUrl(String imagemUrl) { this.imagemUrl = imagemUrl; }
    public boolean isNovo() { return novo; }
    public void setNovo(boolean novo) { this.novo = novo; }
    public boolean isMaisVendido() { return maisVendido; }
    public void setMaisVendido(boolean maisVendido) { this.maisVendido = maisVendido; }
    public String getPalavrasChave() { return palavrasChave; }
    public void setPalavrasChave(String palavrasChave) { this.palavrasChave = palavrasChave; }
    public boolean isAtivo() { return ativo; }
    public void setAtivo(boolean ativo) { this.ativo = ativo; }
    public int getOrdem() { return ordem; }
    public void setOrdem(int ordem) { this.ordem = ordem; }
    public List<ProdutoTamanho> getTamanhos() { return tamanhos; }
    public void setTamanhos(List<ProdutoTamanho> tamanhos) { this.tamanhos = tamanhos; }
}
