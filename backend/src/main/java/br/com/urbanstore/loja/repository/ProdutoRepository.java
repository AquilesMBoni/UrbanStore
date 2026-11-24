package br.com.urbanstore.loja.repository;

import br.com.urbanstore.loja.model.Produto;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProdutoRepository extends JpaRepository<Produto, Long> {

    List<Produto> findByAtivoTrueOrderByOrdemAscIdAsc();

    Optional<Produto> findByIdAndAtivoTrue(Long id);
}
