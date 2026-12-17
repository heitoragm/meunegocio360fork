package br.com.meunegocio360.core.contasreceber.infra;

import br.com.meunegocio360.core.contasreceber.domain.ContaReceber;
import br.com.meunegocio360.core.contasreceber.domain.ContaReceberRepository;
import br.com.meunegocio360.core.contasreceber.domain.OrigemDaConta;
import br.com.meunegocio360.core.contasreceber.domain.StatusDaConta;
import java.time.LocalDate;
import java.util.Collection;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

/**
 * Implementação Spring Data JPA da porta {@link ContaReceberRepository}. Os filtros entram só como
 * parâmetros (nunca concatenados) e são todos aplicados no banco (RNF-BE-16). A descrição usa a
 * collation sem distinção de maiúsculas e acentos (RNF-BE-26).
 */
interface JpaContaReceberRepository extends Repository<ContaReceber, UUID>, ContaReceberRepository {

  String FILTROS =
      """
      c.empresaId = :empresaId
        and (:clienteId is null or c.clienteId = :clienteId)
        and (:origem is null or c.origem = :origem)
        and (:vendaId is null or c.vendaId = :vendaId)
        and c.vencimento >= :vencimentoDe
        and c.vencimento <= :vencimentoAte
        and (:comBusca = false
             or c.descricao like :padrao escape '!'
             or c.clienteId in :clienteIds)
      """;

  String FILTROS_DA_LISTA =
      FILTROS
          + """
          and (:status is null or c.status = :status)
          and (:somenteVencidas = false or c.vencimento < :hoje)
          and (:somenteAVencer = false or c.vencimento >= :hoje)
          """;

  @Override
  @Query(
      value = "select c from ContaReceber c where " + FILTROS_DA_LISTA,
      countQuery = "select count(c) from ContaReceber c where " + FILTROS_DA_LISTA)
  Page<ContaReceber> buscar(
      @Param("empresaId") UUID empresaId,
      @Param("status") StatusDaConta status,
      @Param("somenteVencidas") boolean somenteVencidas,
      @Param("somenteAVencer") boolean somenteAVencer,
      @Param("hoje") LocalDate hoje,
      @Param("clienteId") UUID clienteId,
      @Param("origem") OrigemDaConta origem,
      @Param("vendaId") UUID vendaId,
      @Param("vencimentoDe") LocalDate vencimentoDe,
      @Param("vencimentoAte") LocalDate vencimentoAte,
      @Param("comBusca") boolean comBusca,
      @Param("padrao") String padrao,
      @Param("clienteIds") Collection<UUID> clienteIds,
      Pageable pagina);

  @Override
  @Query(
      "select new br.com.meunegocio360.core.contasreceber.domain.ContaReceberRepository"
          + "$TotalPorStatus(c.status, count(c), sum(c.valor))"
          + " from ContaReceber c where "
          + FILTROS
          + " group by c.status")
  java.util.List<TotalPorStatus> totaisPorStatus(
      @Param("empresaId") UUID empresaId,
      @Param("clienteId") UUID clienteId,
      @Param("origem") OrigemDaConta origem,
      @Param("vendaId") UUID vendaId,
      @Param("vencimentoDe") LocalDate vencimentoDe,
      @Param("vencimentoAte") LocalDate vencimentoAte,
      @Param("comBusca") boolean comBusca,
      @Param("padrao") String padrao,
      @Param("clienteIds") Collection<UUID> clienteIds);

  @Override
  @Query(
      "select new br.com.meunegocio360.core.contasreceber.domain.ContaReceberRepository"
          + "$Total(count(c), sum(c.valor))"
          + " from ContaReceber c where "
          + FILTROS
          + " and c.status = br.com.meunegocio360.core.contasreceber.domain.StatusDaConta.ABERTA"
          + " and c.vencimento < :hoje")
  Total totalDasVencidas(
      @Param("empresaId") UUID empresaId,
      @Param("hoje") LocalDate hoje,
      @Param("clienteId") UUID clienteId,
      @Param("origem") OrigemDaConta origem,
      @Param("vendaId") UUID vendaId,
      @Param("vencimentoDe") LocalDate vencimentoDe,
      @Param("vencimentoAte") LocalDate vencimentoAte,
      @Param("comBusca") boolean comBusca,
      @Param("padrao") String padrao,
      @Param("clienteIds") Collection<UUID> clienteIds);
}
