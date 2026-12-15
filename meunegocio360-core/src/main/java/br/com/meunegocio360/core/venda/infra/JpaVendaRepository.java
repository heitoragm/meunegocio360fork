package br.com.meunegocio360.core.venda.infra;

import br.com.meunegocio360.core.venda.domain.StatusVenda;
import br.com.meunegocio360.core.venda.domain.Venda;
import br.com.meunegocio360.core.venda.domain.VendaRepository;
import java.time.LocalDate;
import java.util.Collection;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

/**
 * Implementação Spring Data JPA da porta {@link VendaRepository}. Os filtros entram só como
 * parâmetros (nunca concatenados) e são todos aplicados no banco (RNF-BE-16).
 */
interface JpaVendaRepository extends Repository<Venda, UUID>, VendaRepository {

  @Override
  @Query(
      "select count(v) > 0 from Venda v where v.empresaId = :empresaId and v.clienteId = :clienteId")
  boolean existeVendaDoCliente(
      @Param("empresaId") UUID empresaId, @Param("clienteId") UUID clienteId);

  @Override
  @Query(
      """
      select count(i) > 0 from ItemVenda i
       where i.empresaId = :empresaId and i.itemCatalogoId = :itemCatalogoId
      """)
  boolean existeVendaDoItem(
      @Param("empresaId") UUID empresaId, @Param("itemCatalogoId") UUID itemCatalogoId);

  @Override
  @Query(
      value =
          """
          select v from Venda v
           where v.empresaId = :empresaId
             and (:status is null or v.status = :status)
             and (:clienteId is null or v.clienteId = :clienteId)
             and v.dataVenda >= :de
             and v.dataVenda <= :ate
             and (:comBusca = false or v.numero = :numero or v.clienteId in :clienteIds)
          """,
      countQuery =
          """
          select count(v) from Venda v
           where v.empresaId = :empresaId
             and (:status is null or v.status = :status)
             and (:clienteId is null or v.clienteId = :clienteId)
             and v.dataVenda >= :de
             and v.dataVenda <= :ate
             and (:comBusca = false or v.numero = :numero or v.clienteId in :clienteIds)
          """)
  Page<Venda> buscar(
      @Param("empresaId") UUID empresaId,
      @Param("status") StatusVenda status,
      @Param("clienteId") UUID clienteId,
      @Param("de") LocalDate de,
      @Param("ate") LocalDate ate,
      @Param("comBusca") boolean comBusca,
      @Param("numero") Integer numero,
      @Param("clienteIds") Collection<UUID> clienteIds,
      Pageable pagina);
}
