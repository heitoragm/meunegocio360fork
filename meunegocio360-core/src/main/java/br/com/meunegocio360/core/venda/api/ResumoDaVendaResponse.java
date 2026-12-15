package br.com.meunegocio360.core.venda.api;

import br.com.meunegocio360.core.venda.application.ResumoDaVenda;
import br.com.meunegocio360.core.venda.domain.StatusVenda;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

/** Linha da listagem de vendas: sem itens nem histórico (use GET /vendas/{id} para eles). */
public record ResumoDaVendaResponse(
    @Schema(example = "0b6c3f4e-8d21-4a77-9c1e-5a2d7e9f1a30") UUID id,
    @Schema(example = "128", description = "Nulo enquanto for rascunho") Integer numero,
    @Schema(example = "CONFIRMADA") StatusVenda status,
    ClienteDoResumoResponse cliente,
    @Schema(example = "2026-12-10") LocalDate dataVenda,
    @Schema(example = "224.75") String total,
    @Schema(example = "2026-12-10T14:20:00Z") Instant criadoEm,
    @Schema(example = "2026-12-10T14:30:00Z") Instant atualizadoEm,
    @Schema(example = "2") long versao) {

  public record ClienteDoResumoResponse(
      @Schema(example = "6c1f0a52-3b7e-4f0e-9a3e-2f7a1d5b8c90") UUID id,
      @Schema(example = "Maria da Silva") String nome) {}

  static ResumoDaVendaResponse de(ResumoDaVenda resumo) {
    return new ResumoDaVendaResponse(
        resumo.id(),
        resumo.numero(),
        resumo.status(),
        new ClienteDoResumoResponse(resumo.cliente().id(), resumo.cliente().nome()),
        resumo.dataVenda(),
        CamposDaVenda.dinheiro(resumo.total()),
        resumo.criadoEm(),
        resumo.atualizadoEm(),
        resumo.versao());
  }
}
