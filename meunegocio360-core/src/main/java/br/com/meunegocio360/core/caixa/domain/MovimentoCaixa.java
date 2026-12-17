package br.com.meunegocio360.core.caixa.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Objects;
import java.util.UUID;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/**
 * Lançamento do livro de caixa (RF-BE-008). Só existe criação: sem setters, sem versão, e o banco
 * rejeita UPDATE e DELETE. Corrigir um lançamento é criar o movimento oposto (estorno).
 */
@Entity
@Table(name = "movimento_caixa")
public class MovimentoCaixa {

  @Id private UUID id;

  @Column(name = "empresa_id", nullable = false, updatable = false)
  private UUID empresaId;

  @Enumerated(EnumType.STRING)
  @JdbcTypeCode(SqlTypes.VARCHAR)
  @Column(nullable = false, length = 7, updatable = false)
  private TipoDeMovimento tipo;

  @Column(nullable = false, precision = 12, scale = 2, updatable = false)
  private BigDecimal valor;

  @Column(name = "data_movimento", nullable = false, updatable = false)
  private LocalDate dataMovimento;

  @Column(nullable = false, length = 200, updatable = false)
  private String descricao;

  @Enumerated(EnumType.STRING)
  @JdbcTypeCode(SqlTypes.VARCHAR)
  @Column(nullable = false, length = 15, updatable = false)
  private OrigemDoMovimento origem;

  @Column(name = "conta_receber_id", updatable = false)
  private UUID contaReceberId;

  @Column(name = "sequencia_baixa", updatable = false)
  private Integer sequenciaBaixa;

  @Column(name = "estorna_movimento_id", updatable = false)
  private UUID estornaMovimentoId;

  @Column(name = "criado_por", nullable = false, updatable = false)
  private UUID criadoPor;

  @Column(name = "criado_em", nullable = false, updatable = false)
  private Instant criadoEm;

  protected MovimentoCaixa() {}

  /** Entrada gerada pela baixa de uma conta a receber. */
  public static MovimentoCaixa entradaDaBaixa(
      UUID empresaId,
      BigDecimal valor,
      LocalDate data,
      String descricao,
      UUID contaReceberId,
      int sequenciaBaixa,
      UUID usuarioId,
      Instant agora) {
    MovimentoCaixa m = base(empresaId, TipoDeMovimento.ENTRADA, valor, data, descricao, usuarioId);
    m.origem = OrigemDoMovimento.CONTA_RECEBER;
    m.contaReceberId = Objects.requireNonNull(contaReceberId);
    m.sequenciaBaixa = sequenciaBaixa;
    m.criadoEm = agora.truncatedTo(ChronoUnit.MICROS);
    return m;
  }

  /** Lançamento oposto ao movimento original, que permanece intacto. */
  public MovimentoCaixa estorno(
      LocalDate data, String descricaoDoEstorno, UUID usuarioId, Instant agora) {
    TipoDeMovimento oposto =
        tipo == TipoDeMovimento.ENTRADA ? TipoDeMovimento.SAIDA : TipoDeMovimento.ENTRADA;
    MovimentoCaixa m = base(empresaId, oposto, valor, data, descricaoDoEstorno, usuarioId);
    m.origem = OrigemDoMovimento.ESTORNO;
    m.contaReceberId = contaReceberId;
    m.estornaMovimentoId = id;
    m.criadoEm = agora.truncatedTo(ChronoUnit.MICROS);
    return m;
  }

  private static MovimentoCaixa base(
      UUID empresaId,
      TipoDeMovimento tipo,
      BigDecimal valor,
      LocalDate data,
      String descricao,
      UUID usuarioId) {
    MovimentoCaixa m = new MovimentoCaixa();
    m.id = UUID.randomUUID();
    m.empresaId = Objects.requireNonNull(empresaId);
    m.tipo = tipo;
    m.valor = Objects.requireNonNull(valor);
    m.dataMovimento = Objects.requireNonNull(data);
    m.descricao = Objects.requireNonNull(descricao);
    m.criadoPor = Objects.requireNonNull(usuarioId);
    return m;
  }

  public UUID getId() {
    return id;
  }

  public UUID getEmpresaId() {
    return empresaId;
  }

  public TipoDeMovimento getTipo() {
    return tipo;
  }

  public BigDecimal getValor() {
    return valor;
  }

  public LocalDate getDataMovimento() {
    return dataMovimento;
  }

  public String getDescricao() {
    return descricao;
  }

  public OrigemDoMovimento getOrigem() {
    return origem;
  }

  public UUID getContaReceberId() {
    return contaReceberId;
  }

  public Integer getSequenciaBaixa() {
    return sequenciaBaixa;
  }

  public UUID getEstornaMovimentoId() {
    return estornaMovimentoId;
  }

  public UUID getCriadoPor() {
    return criadoPor;
  }

  public Instant getCriadoEm() {
    return criadoEm;
  }
}
