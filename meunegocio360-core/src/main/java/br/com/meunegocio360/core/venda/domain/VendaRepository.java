package br.com.meunegocio360.core.venda.domain;

import java.time.LocalDate;
import java.util.Collection;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** Porta de persistência das vendas (RNF-010). Toda operação recebe a empresa (RNF-096). */
public interface VendaRepository {

  Optional<Venda> findByIdAndEmpresaId(UUID id, UUID empresaId);

  /** A venda existe em qualquer status: base do vínculo do cliente (RN-13). */
  boolean existeVendaDoCliente(UUID empresaId, UUID clienteId);

  /** A venda tem o item em qualquer status: base do vínculo do item de catálogo (RN-13). */
  boolean existeVendaDoItem(UUID empresaId, UUID itemCatalogoId);

  /**
   * Busca paginada, com filtros combinados por E (RN-14). Todos os filtros ficam no banco.
   *
   * @param status {@code null} para todos
   * @param clienteId {@code null} para todos
   * @param de limite inferior inclusivo de {@code dataVenda} (o chamador usa uma data muito antiga
   *     para "sem limite": o PostgreSQL não infere o tipo de um parâmetro de data nulo)
   * @param ate limite superior inclusivo de {@code dataVenda}
   * @param comBusca {@code true} quando há {@code q}: então a venda precisa ter o {@code numero}
   *     informado OU um cliente entre {@code clienteIds}
   * @param numero número procurado, ou {@code null}
   * @param clienteIds clientes cujo nome casa com a busca (nunca nula; pode ser vazia)
   */
  Page<Venda> buscar(
      UUID empresaId,
      StatusVenda status,
      UUID clienteId,
      LocalDate de,
      LocalDate ate,
      boolean comBusca,
      Integer numero,
      Collection<UUID> clienteIds,
      Pageable pagina);

  Venda saveAndFlush(Venda venda);

  void delete(Venda venda);

  void flush();
}
