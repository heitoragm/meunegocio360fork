package br.com.meunegocio360.core.shared.auditoria.domain;

import java.util.List;
import java.util.UUID;

/**
 * Porta da trilha de auditoria (RNF-010). Só oferece gravação e consulta: a aplicação não altera
 * nem apaga registros (RN-12).
 */
public interface RegistroAuditoriaRepository {

  RegistroAuditoria save(RegistroAuditoria registro);

  /** Histórico da entidade em ordem cronológica. */
  List<RegistroAuditoria> listarDaEntidade(UUID empresaId, String entidade, UUID entidadeId);
}
