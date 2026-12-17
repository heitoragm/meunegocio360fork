package br.com.meunegocio360.core.contasreceber.application;

import br.com.meunegocio360.core.contasreceber.domain.ContaReceber;
import br.com.meunegocio360.core.shared.auditoria.domain.RegistroAuditoria;
import br.com.meunegocio360.core.shared.auditoria.domain.RegistroAuditoriaRepository;
import java.time.Instant;
import java.util.UUID;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Grava a auditoria da conta (RN-15) sempre na transação da operação. O detalhe é curto (como o
 * motivo) e nunca inclui dados pessoais do cliente (RNF-025).
 */
@Component
class AuditoriaDaConta {

  static final String ENTIDADE = "CONTA_RECEBER";
  static final String CRIADA = "CONTA_RECEBER_CRIADA";
  static final String BAIXADA = "CONTA_RECEBER_BAIXADA";
  static final String ESTORNADA = "CONTA_RECEBER_ESTORNADA";
  static final String CANCELADA = "CONTA_RECEBER_CANCELADA";

  private final RegistroAuditoriaRepository auditoria;

  AuditoriaDaConta(RegistroAuditoriaRepository auditoria) {
    this.auditoria = auditoria;
  }

  @Transactional(propagation = Propagation.MANDATORY)
  void registrar(ContaReceber conta, String acao, UUID usuarioId, String detalhe, Instant agora) {
    auditoria.save(
        RegistroAuditoria.de(
            conta.getEmpresaId(), ENTIDADE, conta.getId(), acao, usuarioId, detalhe, agora));
  }
}
