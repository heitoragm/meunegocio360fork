package br.com.meunegocio360.core.caixa.application;

import br.com.meunegocio360.core.caixa.domain.MovimentoCaixa;
import br.com.meunegocio360.core.caixa.domain.MovimentoCaixaRepository;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Id do movimento de entrada da baixa vigente de uma conta a receber (RF-BE-008). */
@Service
public class ConsultarMovimentoDaBaixa {

  private final MovimentoCaixaRepository movimentos;

  ConsultarMovimentoDaBaixa(MovimentoCaixaRepository movimentos) {
    this.movimentos = movimentos;
  }

  @Transactional(readOnly = true)
  public Optional<UUID> executar(UUID empresaId, UUID contaReceberId, int sequenciaBaixa) {
    return movimentos
        .findByEmpresaIdAndContaReceberIdAndSequenciaBaixa(
            empresaId, contaReceberId, sequenciaBaixa)
        .map(MovimentoCaixa::getId);
  }
}
