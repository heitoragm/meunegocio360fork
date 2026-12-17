package br.com.meunegocio360.core.caixa.domain;

import java.util.Optional;
import java.util.UUID;

/** Porta de persistência do livro de caixa (RNF-010). Só grava e consulta: nunca altera. */
public interface MovimentoCaixaRepository {

  MovimentoCaixa saveAndFlush(MovimentoCaixa movimento);

  /** A entrada gerada por uma baixa específica da conta. */
  Optional<MovimentoCaixa> findByEmpresaIdAndContaReceberIdAndSequenciaBaixa(
      UUID empresaId, UUID contaReceberId, Integer sequenciaBaixa);
}
