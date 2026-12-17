package br.com.meunegocio360.core.contasreceber.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Objects;
import java.util.UUID;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/**
 * Conta a receber da empresa ativa (RF-BE-008). Guarda só ids de cliente, venda e usuários, sem
 * relação JPA com outras features (RNF-BE-05). As transições assumem que o chamador já conferiu a
 * situação (para devolver {@code RECEIVABLE_INVALID_STATUS}); aqui um uso indevido é erro de
 * programação.
 */
@Entity
@Table(name = "conta_receber")
public class ContaReceber {

  @Id private UUID id;

  @Column(name = "empresa_id", nullable = false, updatable = false)
  private UUID empresaId;

  @Column(name = "cliente_id", nullable = false)
  private UUID clienteId;

  @Column(name = "venda_id", updatable = false)
  private UUID vendaId;

  @Enumerated(EnumType.STRING)
  @JdbcTypeCode(SqlTypes.VARCHAR)
  @Column(nullable = false, length = 15, updatable = false)
  private OrigemDaConta origem;

  @Column(nullable = false, length = 200)
  private String descricao;

  @Column(name = "parcela_numero", updatable = false)
  private Short parcelaNumero;

  @Column(name = "parcela_total", updatable = false)
  private Short parcelaTotal;

  @Column(nullable = false, precision = 12, scale = 2)
  private BigDecimal valor;

  @Column(nullable = false)
  private LocalDate vencimento;

  @Enumerated(EnumType.STRING)
  @JdbcTypeCode(SqlTypes.VARCHAR)
  @Column(nullable = false, length = 10)
  private StatusDaConta status;

  @Column(name = "data_pagamento")
  private LocalDate dataPagamento;

  @Column(name = "sequencia_baixa", nullable = false)
  private int sequenciaBaixa;

  @Column(name = "cancelada_em")
  private Instant canceladaEm;

  @Column(name = "cancelada_por")
  private UUID canceladaPor;

  @Column(name = "motivo_cancelamento", length = 300)
  private String motivoCancelamento;

  @Column(name = "criado_em", nullable = false, updatable = false)
  private Instant criadoEm;

  @Column(name = "atualizado_em", nullable = false)
  private Instant atualizadoEm;

  /** Wrapper (e não primitivo) para que o Spring Data reconheça a entidade nova pelo valor nulo. */
  @Version
  @Column(nullable = false)
  private Long versao;

  protected ContaReceber() {}

  /** Lançamento manual do financeiro (RN-04). */
  public static ContaReceber manual(
      UUID empresaId,
      UUID clienteId,
      String descricao,
      BigDecimal valor,
      LocalDate vencimento,
      Instant agora) {
    ContaReceber conta = nova(empresaId, clienteId, OrigemDaConta.MANUAL, agora);
    conta.descricao = Objects.requireNonNull(descricao);
    conta.valor = Objects.requireNonNull(valor);
    conta.vencimento = Objects.requireNonNull(vencimento);
    return conta;
  }

  /** Parcela gerada pela confirmação da venda (RN-05). */
  public static ContaReceber daVenda(
      UUID empresaId,
      UUID clienteId,
      UUID vendaId,
      int numeroDaVenda,
      int parcela,
      int totalDeParcelas,
      BigDecimal valor,
      LocalDate vencimento,
      Instant agora) {
    ContaReceber conta = nova(empresaId, clienteId, OrigemDaConta.VENDA, agora);
    conta.vendaId = Objects.requireNonNull(vendaId);
    conta.descricao = "Venda nº " + numeroDaVenda + " — parcela " + parcela + "/" + totalDeParcelas;
    conta.parcelaNumero = (short) parcela;
    conta.parcelaTotal = (short) totalDeParcelas;
    conta.valor = Objects.requireNonNull(valor);
    conta.vencimento = Objects.requireNonNull(vencimento);
    return conta;
  }

  private static ContaReceber nova(
      UUID empresaId, UUID clienteId, OrigemDaConta origem, Instant agora) {
    ContaReceber conta = new ContaReceber();
    conta.id = UUID.randomUUID();
    conta.empresaId = Objects.requireNonNull(empresaId);
    conta.clienteId = Objects.requireNonNull(clienteId);
    conta.origem = origem;
    conta.status = StatusDaConta.ABERTA;
    conta.criadoEm = naPrecisaoDoBanco(agora);
    conta.atualizadoEm = conta.criadoEm;
    return conta;
  }

  /** Edição de conta aberta; a regra de quais campos mudam por origem é do caso de uso (RN-09). */
  public void editar(
      UUID novoClienteId,
      String novaDescricao,
      BigDecimal novoValor,
      LocalDate novoVencimento,
      Instant agora) {
    exigirStatus(StatusDaConta.ABERTA);
    clienteId = Objects.requireNonNull(novoClienteId);
    descricao = Objects.requireNonNull(novaDescricao);
    valor = Objects.requireNonNull(novoValor);
    vencimento = Objects.requireNonNull(novoVencimento);
    atualizadoEm = naPrecisaoDoBanco(agora);
  }

  /** Baixa total; cada baixa recebe uma nova sequência, que identifica seu movimento de caixa. */
  public void baixar(LocalDate dataDoPagamento, Instant agora) {
    exigirStatus(StatusDaConta.ABERTA);
    status = StatusDaConta.PAGA;
    dataPagamento = Objects.requireNonNull(dataDoPagamento);
    sequenciaBaixa++;
    atualizadoEm = naPrecisaoDoBanco(agora);
  }

  /** Estorno da baixa: a conta volta a ficar em aberto, sem data de pagamento. */
  public void estornarBaixa(Instant agora) {
    exigirStatus(StatusDaConta.PAGA);
    status = StatusDaConta.ABERTA;
    dataPagamento = null;
    atualizadoEm = naPrecisaoDoBanco(agora);
  }

  public void cancelar(String motivo, UUID usuarioId, Instant agora) {
    exigirStatus(StatusDaConta.ABERTA);
    status = StatusDaConta.CANCELADA;
    canceladaEm = naPrecisaoDoBanco(agora);
    canceladaPor = Objects.requireNonNull(usuarioId);
    motivoCancelamento = Objects.requireNonNull(motivo);
    atualizadoEm = canceladaEm;
  }

  /**
   * Situação efetiva (RN-03): aberta com vencimento anterior a {@code hoje} é {@code VENCIDA};
   * vencer hoje não é estar vencida. {@code hoje} é a data no fuso da empresa.
   */
  public SituacaoDaConta situacao(LocalDate hoje) {
    return switch (status) {
      case PAGA -> SituacaoDaConta.PAGA;
      case CANCELADA -> SituacaoDaConta.CANCELADA;
      case ABERTA -> vencimento.isBefore(hoje) ? SituacaoDaConta.VENCIDA : SituacaoDaConta.ABERTA;
    };
  }

  /** Dias entre o vencimento e hoje quando vencida; senão, zero. */
  public long diasEmAtraso(LocalDate hoje) {
    return situacao(hoje) == SituacaoDaConta.VENCIDA
        ? ChronoUnit.DAYS.between(vencimento, hoje)
        : 0;
  }

  /** RNF-BE-28: a versão enviada pelo cliente precisa ser a versão atual. */
  public boolean estaNaVersao(long versaoInformada) {
    return versao != null && versao == versaoInformada;
  }

  public boolean estaEm(StatusDaConta esperado) {
    return status == esperado;
  }

  public boolean eDeVenda() {
    return origem == OrigemDaConta.VENDA;
  }

  private void exigirStatus(StatusDaConta esperado) {
    if (status != esperado) {
      throw new IllegalStateException("Conta " + id + " está " + status + ", esperado " + esperado);
    }
  }

  /** TIMESTAMPTZ(6) guarda microssegundos: a resposta mostra o mesmo instante que as consultas. */
  private static Instant naPrecisaoDoBanco(Instant instante) {
    return instante.truncatedTo(ChronoUnit.MICROS);
  }

  public UUID getId() {
    return id;
  }

  public UUID getEmpresaId() {
    return empresaId;
  }

  public UUID getClienteId() {
    return clienteId;
  }

  public UUID getVendaId() {
    return vendaId;
  }

  public OrigemDaConta getOrigem() {
    return origem;
  }

  public String getDescricao() {
    return descricao;
  }

  public Short getParcelaNumero() {
    return parcelaNumero;
  }

  public Short getParcelaTotal() {
    return parcelaTotal;
  }

  public BigDecimal getValor() {
    return valor;
  }

  public LocalDate getVencimento() {
    return vencimento;
  }

  public StatusDaConta getStatus() {
    return status;
  }

  public LocalDate getDataPagamento() {
    return dataPagamento;
  }

  public int getSequenciaBaixa() {
    return sequenciaBaixa;
  }

  public Instant getCanceladaEm() {
    return canceladaEm;
  }

  public UUID getCanceladaPor() {
    return canceladaPor;
  }

  public String getMotivoCancelamento() {
    return motivoCancelamento;
  }

  public Instant getCriadoEm() {
    return criadoEm;
  }

  public Instant getAtualizadoEm() {
    return atualizadoEm;
  }

  public Long getVersao() {
    return versao;
  }
}
