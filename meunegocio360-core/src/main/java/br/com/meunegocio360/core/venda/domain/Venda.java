package br.com.meunegocio360.core.venda.domain;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.UUID;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/**
 * Venda da empresa ativa (RF-BE-007). Guarda apenas ids de cliente, de empresa e de usuários, sem
 * relação JPA com outras features (RNF-BE-05). Os totais são sempre calculados por {@link
 * CalculoDaVenda} a partir das linhas, nunca recebidos do cliente (RN-04).
 *
 * <p>As transições assumem que o chamador já conferiu o status (para devolver {@code
 * SALE_INVALID_STATUS}); aqui um uso indevido é erro de programação.
 */
@Entity
@Table(name = "venda")
public class Venda {

  @Id private UUID id;

  @Column(name = "empresa_id", nullable = false, updatable = false)
  private UUID empresaId;

  @Column(name = "cliente_id", nullable = false)
  private UUID clienteId;

  private Integer numero;

  @Enumerated(EnumType.STRING)
  @JdbcTypeCode(SqlTypes.VARCHAR)
  @Column(nullable = false, length = 10)
  private StatusVenda status;

  @Column(name = "data_venda", nullable = false)
  private LocalDate dataVenda;

  @Column(length = 500)
  private String observacao;

  @Column(nullable = false, precision = 12, scale = 2)
  private BigDecimal total;

  @Column(name = "confirmada_em")
  private Instant confirmadaEm;

  @Column(name = "confirmada_por")
  private UUID confirmadaPor;

  @Column(name = "cancelada_em")
  private Instant canceladaEm;

  @Column(name = "cancelada_por")
  private UUID canceladaPor;

  @Column(name = "motivo_cancelamento", length = 300)
  private String motivoCancelamento;

  @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
  @JoinColumn(name = "venda_id", nullable = false, updatable = false)
  @OrderBy("ordem")
  private List<ItemVenda> itens = new ArrayList<>();

  @Column(name = "criado_em", nullable = false, updatable = false)
  private Instant criadoEm;

  @Column(name = "atualizado_em", nullable = false)
  private Instant atualizadoEm;

  /** Wrapper (e não primitivo) para que o Spring Data reconheça a entidade nova pelo valor nulo. */
  @Version
  @Column(nullable = false)
  private Long versao;

  protected Venda() {}

  /** Novo rascunho, sem número, na empresa informada pelo servidor (RN-01, RN-09). */
  public static Venda novo(
      UUID empresaId,
      UUID clienteId,
      LocalDate dataVenda,
      String observacao,
      List<DadosDoItemDaVenda> itens,
      Instant agora) {
    Venda venda = new Venda();
    venda.id = UUID.randomUUID();
    venda.empresaId = Objects.requireNonNull(empresaId);
    venda.status = StatusVenda.RASCUNHO;
    venda.criadoEm = naPrecisaoDoBanco(agora);
    venda.atualizadoEm = venda.criadoEm;
    venda.aplicar(clienteId, dataVenda, observacao, itens, agora);
    return venda;
  }

  /** Edição do rascunho, com substituição completa dos itens (RN-06). */
  public void atualizarRascunho(
      UUID novoClienteId,
      LocalDate novaData,
      String novaObservacao,
      List<DadosDoItemDaVenda> novosItens,
      Instant agora) {
    exigirStatus(StatusVenda.RASCUNHO);
    aplicar(novoClienteId, novaData, novaObservacao, novosItens, agora);
    atualizadoEm = naPrecisaoDoBanco(agora);
  }

  public void confirmar(int novoNumero, UUID usuarioId, Instant agora) {
    exigirStatus(StatusVenda.RASCUNHO);
    numero = novoNumero;
    status = StatusVenda.CONFIRMADA;
    confirmadaEm = naPrecisaoDoBanco(agora);
    confirmadaPor = Objects.requireNonNull(usuarioId);
    atualizadoEm = confirmadaEm;
  }

  public void cancelar(String motivo, UUID usuarioId, Instant agora) {
    exigirStatus(StatusVenda.CONFIRMADA);
    status = StatusVenda.CANCELADA;
    canceladaEm = naPrecisaoDoBanco(agora);
    canceladaPor = Objects.requireNonNull(usuarioId);
    motivoCancelamento = Objects.requireNonNull(motivo);
    atualizadoEm = canceladaEm;
  }

  /** RNF-BE-28: a versão enviada pelo cliente precisa ser a versão atual. */
  public boolean estaNaVersao(long versaoInformada) {
    return versao != null && versao == versaoInformada;
  }

  public boolean estaEm(StatusVenda esperado) {
    return status == esperado;
  }

  private void exigirStatus(StatusVenda esperado) {
    if (status != esperado) {
      throw new IllegalStateException("Venda " + id + " está " + status + ", esperado " + esperado);
    }
  }

  private void aplicar(
      UUID novoClienteId,
      LocalDate novaData,
      String novaObservacao,
      List<DadosDoItemDaVenda> novosItens,
      Instant agora) {
    CalculoDaVenda.Resultado calculo = CalculoDaVenda.calcular(novosItens);
    clienteId = Objects.requireNonNull(novoClienteId);
    dataVenda = Objects.requireNonNull(novaData);
    observacao = novaObservacao;
    total = calculo.total();
    itens.clear();
    for (int i = 0; i < novosItens.size(); i++) {
      itens.add(
          ItemVenda.novo(
              empresaId, i + 1, novosItens.get(i), calculo.totaisDosItens().get(i), agora));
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

  public Integer getNumero() {
    return numero;
  }

  public StatusVenda getStatus() {
    return status;
  }

  public LocalDate getDataVenda() {
    return dataVenda;
  }

  public String getObservacao() {
    return observacao;
  }

  public BigDecimal getTotal() {
    return total;
  }

  public Instant getConfirmadaEm() {
    return confirmadaEm;
  }

  public UUID getConfirmadaPor() {
    return confirmadaPor;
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

  public List<ItemVenda> getItens() {
    return List.copyOf(itens);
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
