package br.com.meunegocio360.core.shared.auditoria.infra;

import br.com.meunegocio360.core.shared.auditoria.domain.RegistroAuditoria;
import br.com.meunegocio360.core.shared.auditoria.domain.RegistroAuditoriaRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

/** Implementação Spring Data JPA da porta {@link RegistroAuditoriaRepository}. */
interface JpaRegistroAuditoriaRepository
    extends Repository<RegistroAuditoria, UUID>, RegistroAuditoriaRepository {

  @Override
  @Query(
      """
      select r from RegistroAuditoria r
       where r.empresaId = :empresaId and r.entidade = :entidade and r.entidadeId = :entidadeId
       order by r.ocorridoEm, r.id
      """)
  List<RegistroAuditoria> listarDaEntidade(
      @Param("empresaId") UUID empresaId,
      @Param("entidade") String entidade,
      @Param("entidadeId") UUID entidadeId);
}
