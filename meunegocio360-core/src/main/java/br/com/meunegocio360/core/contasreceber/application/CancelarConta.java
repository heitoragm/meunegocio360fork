package br.com.meunegocio360.core.contasreceber.application;

import br.com.meunegocio360.core.contasreceber.domain.ContaReceber;
import br.com.meunegocio360.core.contasreceber.domain.ContaReceberRepository;
import br.com.meunegocio360.core.contasreceber.domain.StatusDaConta;
import br.com.meunegocio360.core.shared.web.VersaoDesatualizadaException;
import java.time.Clock;
import java.time.Instant;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * POST /contas-receber/{id}/cancelamento (RN-10): só conta aberta ou vencida e de origem MANUAL. A
 * conta de venda só é cancelada pelo cancelamento da venda. Contas nunca são excluídas.
 */
@Service
public class CancelarConta {

  private static final Logger log = LoggerFactory.getLogger(CancelarConta.class);

  private final ContaReceberRepository contas;
  private final ContasDaEmpresa contasDaEmpresa;
  private final AuditoriaDaConta auditoria;
  private final FichasDaConta fichas;
  private final Clock clock;

  CancelarConta(
      ContaReceberRepository contas,
      ContasDaEmpresa contasDaEmpresa,
      AuditoriaDaConta auditoria,
      FichasDaConta fichas,
      Clock clock) {
    this.contas = contas;
    this.contasDaEmpresa = contasDaEmpresa;
    this.auditoria = auditoria;
    this.fichas = fichas;
    this.clock = clock;
  }

  @Transactional
  public FichaDaConta executar(UUID id, long versao, String motivo, UUID usuarioId) {
    ContaReceber conta = contasDaEmpresa.paraEscrita(id);
    if (!conta.estaEm(StatusDaConta.ABERTA)) {
      throw new ContaComStatusInvalidoException();
    }
    if (conta.eDeVenda()) {
      throw ContaDeVendaException.aoCancelar();
    }
    if (!conta.estaNaVersao(versao)) {
      throw new VersaoDesatualizadaException();
    }
    Instant agora = clock.instant();
    conta.cancelar(motivo, usuarioId, agora);
    contas.saveAndFlush(conta);
    auditoria.registrar(conta, AuditoriaDaConta.CANCELADA, usuarioId, motivo, agora);
    log.info("Conta a receber cancelada contaId={}", conta.getId());
    return fichas.completa(conta, contasDaEmpresa.hoje());
  }
}
