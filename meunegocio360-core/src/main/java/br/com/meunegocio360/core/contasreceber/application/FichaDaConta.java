package br.com.meunegocio360.core.contasreceber.application;

import br.com.meunegocio360.core.contasreceber.domain.OrigemDaConta;
import br.com.meunegocio360.core.contasreceber.domain.SituacaoDaConta;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/**
 * Visão da conta devolvida pelos casos de uso; a entidade JPA não sai desta camada. Nas listagens o
 * {@code historico} é {@code null}: só a consulta por id o devolve.
 */
public record FichaDaConta(
    UUID id,
    OrigemDaConta origem,
    VendaDaConta venda,
    ClienteDaConta cliente,
    String descricao,
    ParcelaDaConta parcela,
    BigDecimal valor,
    LocalDate vencimento,
    SituacaoDaConta status,
    long diasEmAtraso,
    LocalDate dataPagamento,
    UUID movimentoCaixaId,
    Instant canceladaEm,
    UsuarioDaFicha canceladaPor,
    String motivoCancelamento,
    List<EventoDoHistorico> historico,
    Instant criadoEm,
    Instant atualizadoEm,
    long versao) {

  public record VendaDaConta(UUID id, Integer numero) {}

  /** Cliente como mostrado na conta; o documento é dado pessoal e nunca vai para logs (RNF-025). */
  public record ClienteDaConta(UUID id, String nome, String documento) {
    @Override
    public String toString() {
      return "ClienteDaConta[id=" + id + "]";
    }
  }

  public record ParcelaDaConta(int numero, int total) {}

  public record UsuarioDaFicha(UUID id, String nome) {}

  public record EventoDoHistorico(
      String acao, String usuario, Instant ocorridoEm, String detalhe) {}
}
