package br.com.meunegocio360.core.venda.application;

import br.com.meunegocio360.core.venda.domain.ResumoDaConta;
import br.com.meunegocio360.core.venda.domain.StatusVenda;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/** Visão completa da venda devolvida pelos casos de uso; a entidade JPA não sai desta camada. */
public record FichaDaVenda(
    UUID id,
    Integer numero,
    StatusVenda status,
    ClienteDaVenda cliente,
    LocalDate dataVenda,
    String observacao,
    List<ItemDaFicha> itens,
    BigDecimal total,
    Instant confirmadaEm,
    UsuarioDaFicha confirmadaPor,
    Instant canceladaEm,
    UsuarioDaFicha canceladaPor,
    String motivoCancelamento,
    List<ResumoDaConta> contasReceber,
    List<EventoDoHistorico> historico,
    Instant criadoEm,
    Instant atualizadoEm,
    long versao) {

  /** Cliente como mostrado na venda; o documento é dado pessoal e nunca vai para logs (RNF-025). */
  public record ClienteDaVenda(UUID id, String nome, String documento) {
    @Override
    public String toString() {
      return "ClienteDaVenda[id=" + id + "]";
    }
  }

  public record ItemDaFicha(
      UUID id,
      UUID itemCatalogoId,
      String codigo,
      String nome,
      String tipo,
      String unidade,
      BigDecimal quantidade,
      BigDecimal precoUnitario,
      BigDecimal total) {}

  public record UsuarioDaFicha(UUID id, String nome) {}

  public record EventoDoHistorico(
      String acao, String usuario, Instant ocorridoEm, String detalhe) {}
}
