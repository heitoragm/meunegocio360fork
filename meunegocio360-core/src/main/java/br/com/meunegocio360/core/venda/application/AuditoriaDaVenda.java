package br.com.meunegocio360.core.venda.application;

import br.com.meunegocio360.core.shared.auditoria.domain.RegistroAuditoria;
import br.com.meunegocio360.core.shared.auditoria.domain.RegistroAuditoriaRepository;
import br.com.meunegocio360.core.venda.domain.Venda;
import java.time.Instant;
import java.util.UUID;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Grava a auditoria da venda (RN-12) sempre na transação da operação: ou tudo é gravado, ou nada. O
 * detalhe é curto (como o motivo) e nunca inclui dados pessoais do cliente (RNF-025).
 */
@Component
class AuditoriaDaVenda {

  static final String ENTIDADE = "VENDA";
  static final String CONFIRMADA = "VENDA_CONFIRMADA";
  static final String CANCELADA = "VENDA_CANCELADA";

  private final RegistroAuditoriaRepository auditoria;

  AuditoriaDaVenda(RegistroAuditoriaRepository auditoria) {
    this.auditoria = auditoria;
  }

  @Transactional(propagation = Propagation.MANDATORY)
  void registrar(Venda venda, String acao, UUID usuarioId, String detalhe, Instant agora) {
    auditoria.save(
        RegistroAuditoria.de(
            venda.getEmpresaId(), ENTIDADE, venda.getId(), acao, usuarioId, detalhe, agora));
  }
}
