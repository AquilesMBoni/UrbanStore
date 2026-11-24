package br.com.urbanstore.loja.service;

import br.com.urbanstore.loja.config.RegrasLoja;
import br.com.urbanstore.loja.dto.ItemPedidoRequest;
import br.com.urbanstore.loja.dto.PedidoRequest;
import br.com.urbanstore.loja.dto.PedidoResponse;
import br.com.urbanstore.loja.exception.RecursoNaoEncontradoException;
import br.com.urbanstore.loja.exception.RegraNegocioException;
import br.com.urbanstore.loja.model.ItemPedido;
import br.com.urbanstore.loja.model.Pedido;
import br.com.urbanstore.loja.model.Produto;
import br.com.urbanstore.loja.model.ProdutoTamanho;
import br.com.urbanstore.loja.model.StatusPedido;
import br.com.urbanstore.loja.repository.PedidoRepository;
import br.com.urbanstore.loja.repository.ProdutoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.Year;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class PedidoService {

    private record ChaveItem(Long produtoId, String tamanho) {}

    private final PedidoRepository pedidoRepository;
    private final ProdutoRepository produtoRepository;
    private final RegrasLoja regras;

    public PedidoService(PedidoRepository pedidoRepository, ProdutoRepository produtoRepository, RegrasLoja regras) {
        this.pedidoRepository = pedidoRepository;
        this.produtoRepository = produtoRepository;
        this.regras = regras;
    }

    /**
     * Fecha o pedido numa única transação: confere o estoque de cada tamanho, baixa as unidades,
     * recalcula subtotal, cupom e frete e grava tudo. Se qualquer item falhar, nada é gravado.
     */
    @Transactional
    public PedidoResponse criar(PedidoRequest req) {
        // Linhas repetidas (mesmo produto e tamanho) viram uma só, para o estoque ser conferido no total
        Map<ChaveItem, Integer> linhas = new LinkedHashMap<>();
        for (ItemPedidoRequest item : req.itens()) {
            linhas.merge(new ChaveItem(item.produtoId(), item.tamanho().trim()), item.quantidade(), Integer::sum);
        }

        Pedido pedido = new Pedido();
        BigDecimal subtotal = BigDecimal.ZERO;

        for (Map.Entry<ChaveItem, Integer> linha : linhas.entrySet()) {
            ChaveItem chave = linha.getKey();
            int quantidade = linha.getValue();

            Produto produto = produtoRepository.findByIdAndAtivoTrue(chave.produtoId())
                    .orElseThrow(() -> new RecursoNaoEncontradoException(
                            "Um item da sacola não está mais disponível. Atualize a página."));

            ProdutoTamanho tamanho = produto.getTamanhos().stream()
                    .filter(t -> t.getRotulo().equals(chave.tamanho()))
                    .findFirst()
                    .orElseThrow(() -> new RegraNegocioException(
                            "O tamanho " + chave.tamanho() + " não existe para " + produto.getNome() + "."));

            if (quantidade > RegrasLoja.LIMITE_POR_ITEM) {
                throw new RegraNegocioException("O limite é de " + RegrasLoja.LIMITE_POR_ITEM
                        + " unidades por tamanho (" + produto.getNome() + ", " + tamanho.getRotulo() + ").");
            }
            if (quantidade > tamanho.getEstoque()) {
                String descricao = produto.getNome() + " (" + tamanho.getRotulo() + ")";
                throw new RegraNegocioException(tamanho.getEstoque() == 0
                        ? descricao + " acabou de esgotar. Retire da sacola para continuar."
                        : "Só restam " + tamanho.getEstoque() + " un. de " + descricao + ".");
            }

            tamanho.setEstoque(tamanho.getEstoque() - quantidade);

            ItemPedido item = new ItemPedido();
            item.setProdutoId(produto.getId());
            item.setNomeProduto(produto.getNome());
            item.setTamanho(tamanho.getRotulo());
            item.setQuantidade(quantidade);
            item.setPrecoUnitario(produto.getPreco().setScale(2, RoundingMode.HALF_UP));
            pedido.adicionarItem(item);

            subtotal = subtotal.add(item.getPrecoUnitario().multiply(BigDecimal.valueOf(quantidade)));
        }

        RegrasLoja.Cupom cupom = null;
        if (req.cupom() != null && !req.cupom().isBlank()) {
            cupom = regras.buscarCupom(req.cupom())
                    .orElseThrow(() -> new RegraNegocioException("Cupom inválido ou expirado."));
        }

        subtotal = subtotal.setScale(2, RoundingMode.HALF_UP);
        BigDecimal desconto = regras.calcularDesconto(subtotal, cupom);
        BigDecimal frete = regras.calcularFrete(subtotal);

        pedido.setCodigo(gerarCodigo());
        pedido.setNomeCliente(req.nomeCliente().trim());
        pedido.setEmail(req.email().trim());
        pedido.setTelefone(req.telefone());
        pedido.setCep(req.cep());
        pedido.setEndereco(req.endereco().trim());
        pedido.setBairro(req.bairro().trim());
        pedido.setCidade(req.cidade().trim());
        pedido.setPagamento(req.pagamento());
        pedido.setCupom(cupom == null ? null : cupom.codigo());
        pedido.setSubtotal(subtotal);
        pedido.setDesconto(desconto);
        pedido.setFrete(frete);
        pedido.setTotal(subtotal.subtract(desconto).add(frete));
        pedido.setStatus(StatusPedido.RECEBIDO);
        pedido.setCriadoEm(LocalDateTime.now().withNano(0));

        return PedidoResponse.de(pedidoRepository.save(pedido));
    }

    private String gerarCodigo() {
        String codigo;
        do {
            codigo = "URB-" + Year.now().getValue() + "-" + String.format("%05d", ThreadLocalRandom.current().nextInt(100_000));
        } while (pedidoRepository.existsByCodigo(codigo));
        return codigo;
    }
}
