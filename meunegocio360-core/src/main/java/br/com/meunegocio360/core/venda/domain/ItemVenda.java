package br.com.meunegocio360.core.venda.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

/**
 * Linha da venda com o snapshot do item de catálogo (RN-05). A referência ao catálogo é só o id,
 * sem relação JPA com a outra feature (RNF-BE-05).
 */
@Entity
@Table(name = "item_venda")
public class ItemVenda {

  @Id private UUID id;

  @Column(name = "empresa_id", nullable = false, updatable = false)
  private UUID empresaId;

  @Column(name = "item_catalogo_id", nullable = false, updatable = false)
  private UUID itemCatalogoId;

  @Column(nullable = false)
  private short ordem;

  @Column(length = 40)
  private String codigo;

  @Column(nullable = false, length = 150)
  private String nome;

  @Column(nullable = false, length = 10)
  private String tipo;

  @Column(nullable = false, length = 6)
  private String unidade;

  @Column(nullable = false, precision = 9, scale = 3)
  private BigDecimal quantidade;

  @Column(name = "preco_unitario", nullable = false, precision = 12, scale = 2)
  private BigDecimal precoUnitario;

  @Column(nullable = false, precision = 12, scale = 2)
  private BigDecimal total;

  @Column(name = "criado_em", nullable = false, updatable = false)
  private Instant criadoEm;

  @Column(name = "atualizado_em", nullable = false)
  private Instant atualizadoEm;

  @Version
  @Column(nullable = false)
  private Long versao;

  protected ItemVenda() {}

  static ItemVenda novo(
      UUID empresaId, int ordem, DadosDoItemDaVenda dados, BigDecimal total, Instant agora) {
    ItemVenda item = new ItemVenda();
    item.id = UUID.randomUUID();
    item.empresaId = empresaId;
    item.itemCatalogoId = dados.itemCatalogoId();
    item.ordem = (short) ordem;
    item.codigo = dados.codigo();
    item.nome = dados.nome();
    item.tipo = dados.tipo();
    item.unidade = dados.unidade();
    item.quantidade = dados.quantidade().setScale(3);
    item.precoUnitario = dados.precoUnitario().setScale(2);
    item.total = total;
    item.criadoEm = agora.truncatedTo(ChronoUnit.MICROS);
    item.atualizadoEm = item.criadoEm;
    return item;
  }

  public UUID getId() {
    return id;
  }

  public UUID getEmpresaId() {
    return empresaId;
  }

  public UUID getItemCatalogoId() {
    return itemCatalogoId;
  }

  public short getOrdem() {
    return ordem;
  }

  public String getCodigo() {
    return codigo;
  }

  public String getNome() {
    return nome;
  }

  public String getTipo() {
    return tipo;
  }

  public String getUnidade() {
    return unidade;
  }

  public BigDecimal getQuantidade() {
    return quantidade;
  }

  public BigDecimal getPrecoUnitario() {
    return precoUnitario;
  }

  public BigDecimal getTotal() {
    return total;
  }
}
