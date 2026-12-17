package br.com.meunegocio360.core.contasreceber.domain;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** Porta de persistência das contas a receber (RNF-010). Toda operação recebe a empresa. */
public interface ContaReceberRepository {

  Optional<ContaReceber> findByIdAndEmpresaId(UUID id, UUID empresaId);

  /** Contas da venda, em ordem de parcela. */
  List<ContaReceber> findByEmpresaIdAndVendaIdOrderByParcelaNumero(UUID empresaId, UUID vendaId);

  /** Qualquer situação: base do vínculo do cliente (RN-14). */
  boolean existsByEmpresaIdAndClienteId(UUID empresaId, UUID clienteId);

  /**
   * Busca paginada, com filtros combinados por E (RN-13). Os filtros de intervalo recebem limites
   * muito amplos para "sem limite": o PostgreSQL não infere o tipo de um parâmetro de data nulo.
   *
   * @param status situação gravada, ou {@code null} para todas
   * @param somenteVencidas só as abertas com vencimento anterior a {@code hoje}
   * @param somenteAVencer só as com vencimento de {@code hoje} em diante
   * @param comBusca {@code true} quando há {@code q}: a descrição casa com {@code padrao} OU o
   *     cliente está entre {@code clienteIds}
   * @param padrao padrão LIKE já escapado com {@code !} (ignorado sem busca)
   */
  Page<ContaReceber> buscar(
      UUID empresaId,
      StatusDaConta status,
      boolean somenteVencidas,
      boolean somenteAVencer,
      LocalDate hoje,
      UUID clienteId,
      OrigemDaConta origem,
      UUID vendaId,
      LocalDate vencimentoDe,
      LocalDate vencimentoAte,
      boolean comBusca,
      String padrao,
      Collection<UUID> clienteIds,
      Pageable pagina);

  /** Quantidade e total por situação gravada, no conjunto filtrado (sem o filtro de status). */
  List<TotalPorStatus> totaisPorStatus(
      UUID empresaId,
      UUID clienteId,
      OrigemDaConta origem,
      UUID vendaId,
      LocalDate vencimentoDe,
      LocalDate vencimentoAte,
      boolean comBusca,
      String padrao,
      Collection<UUID> clienteIds);

  /** Quantidade e total das abertas com vencimento anterior a {@code hoje} (as vencidas). */
  Total totalDasVencidas(
      UUID empresaId,
      LocalDate hoje,
      UUID clienteId,
      OrigemDaConta origem,
      UUID vendaId,
      LocalDate vencimentoDe,
      LocalDate vencimentoAte,
      boolean comBusca,
      String padrao,
      Collection<UUID> clienteIds);

  ContaReceber saveAndFlush(ContaReceber conta);

  /** Linha agregada por situação gravada. */
  record TotalPorStatus(StatusDaConta status, long quantidade, BigDecimal total) {}

  /** Agregado sem agrupamento; {@code total} é nulo quando não há contas. */
  record Total(long quantidade, BigDecimal total) {}
}
