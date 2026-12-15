package br.com.meunegocio360.core.venda.application;

import br.com.meunegocio360.core.venda.domain.StatusVenda;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

/** Linha da listagem de vendas: sem itens nem histórico, que só a consulta por id devolve. */
public record ResumoDaVenda(
    UUID id,
    Integer numero,
    StatusVenda status,
    ClienteDoResumo cliente,
    LocalDate dataVenda,
    BigDecimal total,
    Instant criadoEm,
    Instant atualizadoEm,
    long versao) {

  public record ClienteDoResumo(UUID id, String nome) {
    @Override
    public String toString() {
      return "ClienteDoResumo[id=" + id + "]";
    }
  }
}
