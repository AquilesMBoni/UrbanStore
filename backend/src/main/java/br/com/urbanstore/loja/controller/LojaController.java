package br.com.urbanstore.loja.controller;

import br.com.urbanstore.loja.config.RegrasLoja;
import br.com.urbanstore.loja.dto.CupomRequest;
import br.com.urbanstore.loja.dto.CupomResponse;
import br.com.urbanstore.loja.dto.LojaResponse;
import br.com.urbanstore.loja.dto.PedidoRequest;
import br.com.urbanstore.loja.dto.PedidoResponse;
import br.com.urbanstore.loja.dto.ProdutoResponse;
import br.com.urbanstore.loja.exception.RegraNegocioException;
import br.com.urbanstore.loja.service.PedidoService;
import br.com.urbanstore.loja.service.ProdutoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Todas as rotas da loja (são abertas: a Urban Store não tem painel de administrador). */
@RestController
@RequestMapping("/api")
public class LojaController {

    private final ProdutoService produtoService;
    private final PedidoService pedidoService;
    private final RegrasLoja regras;

    public LojaController(ProdutoService produtoService, PedidoService pedidoService, RegrasLoja regras) {
        this.produtoService = produtoService;
        this.pedidoService = pedidoService;
        this.regras = regras;
    }

    @GetMapping("/loja")
    public LojaResponse loja() {
        RegrasLoja.Cupom promo = regras.getCupomPromocional();
        return new LojaResponse(regras.getFreteGratisAcima(), regras.getFreteFixo(),
                RegrasLoja.LIMITE_POR_ITEM, promo.codigo(), promo.percentual());
    }

    @GetMapping("/produtos")
    public List<ProdutoResponse> produtos() {
        return produtoService.listarAtivos();
    }

    @GetMapping("/produtos/{id}")
    public ProdutoResponse produto(@PathVariable Long id) {
        return produtoService.buscar(id);
    }

    @PostMapping("/cupons/validar")
    public CupomResponse validarCupom(@Valid @RequestBody CupomRequest request) {
        return regras.buscarCupom(request.codigo())
                .map(CupomResponse::de)
                .orElseThrow(() -> new RegraNegocioException("Cupom inválido ou expirado."));
    }

    @PostMapping("/pedidos")
    @ResponseStatus(HttpStatus.CREATED)
    public PedidoResponse criarPedido(@Valid @RequestBody PedidoRequest request) {
        return pedidoService.criar(request);
    }
}
