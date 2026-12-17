package br.com.meunegocio360.core.contasreceber.api;

import br.com.meunegocio360.core.contasreceber.application.FichaDaConta;
import br.com.meunegocio360.core.contasreceber.domain.OrigemDaConta;
import br.com.meunegocio360.core.contasreceber.domain.SituacaoDaConta;
import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/**
 * Conta a receber como exposta na API (RNF-BE-02), sem empresa_id. Valores monetários são decimais
 * em string (RNF-033); instantes em ISO 8601 UTC; datas de negócio em AAAA-MM-DD. Nas listagens o
 * {@code historico} não é enviado.
 */
public record ContaReceberResponse(
    @Schema(example = "e7f8a9b0-1111-4222-8333-444455556666") UUID id,
    @Schema(example = "VENDA") OrigemDaConta origem,
    @Schema(description = "Nulo em contas manuais") VendaDaContaResponse venda,
    ClienteDaContaResponse cliente,
    @Schema(example = "Venda nº 128 — parcela 1/3") String descricao,
    @Schema(description = "Nulo em contas manuais") ParcelaResponse parcela,
    @Schema(example = "100.00") String valor,
    @Schema(example = "2027-01-10") LocalDate vencimento,
    @Schema(example = "ABERTA", description = "Situação efetiva; VENCIDA é derivada da data")
        SituacaoDaConta status,
    @Schema(example = "0", description = "Dias de atraso quando VENCIDA; senão 0")
        long diasEmAtraso,
    @Schema(example = "2026-12-12") LocalDate dataPagamento,
    @Schema(description = "Movimento de caixa da baixa vigente") UUID movimentoCaixaId,
    Instant canceladaEm,
    UsuarioResponse canceladaPor,
    @Schema(example = "Lançamento em duplicidade") String motivoCancelamento,
    @JsonInclude(JsonInclude.Include.NON_NULL) List<EventoResponse> historico,
    @Schema(example = "2026-12-10T14:30:00Z") Instant criadoEm,
    @Schema(example = "2026-12-10T14:30:00Z") Instant atualizadoEm,
    @Schema(example = "0") long versao) {

  public record VendaDaContaResponse(
      @Schema(example = "0b6c3f4e-8d21-4a77-9c1e-5a2d7e9f1a30") UUID id,
      @Schema(example = "128") Integer numero) {}

  public record ClienteDaContaResponse(
      @Schema(example = "6c1f0a52-3b7e-4f0e-9a3e-2f7a1d5b8c90") UUID id,
      @Schema(example = "Maria da Silva") String nome,
      @Schema(example = "52998224725") String documento) {}

  public record ParcelaResponse(
      @Schema(example = "1") int numero, @Schema(example = "3") int total) {}

  public record UsuarioResponse(
      @Schema(example = "a1b2c3d4-0000-4000-8000-000000000001") UUID id,
      @Schema(example = "Fátima Financeiro") String nome) {}

  public record EventoResponse(
      @Schema(example = "CONTA_RECEBER_CRIADA") String acao,
      @Schema(example = "Sistema") String usuario,
      @Schema(example = "2026-12-10T14:30:00Z") Instant ocorridoEm,
      @Schema(example = "Lançamento em duplicidade") String detalhe) {}

  static ContaReceberResponse de(FichaDaConta ficha) {
    return new ContaReceberResponse(
        ficha.id(),
        ficha.origem(),
        ficha.venda() == null
            ? null
            : new VendaDaContaResponse(ficha.venda().id(), ficha.venda().numero()),
        new ClienteDaContaResponse(
            ficha.cliente().id(), ficha.cliente().nome(), ficha.cliente().documento()),
        ficha.descricao(),
        ficha.parcela() == null
            ? null
            : new ParcelaResponse(ficha.parcela().numero(), ficha.parcela().total()),
        CamposDaConta.dinheiro(ficha.valor()),
        ficha.vencimento(),
        ficha.status(),
        ficha.diasEmAtraso(),
        ficha.dataPagamento(),
        ficha.movimentoCaixaId(),
        ficha.canceladaEm(),
        ficha.canceladaPor() == null
            ? null
            : new UsuarioResponse(ficha.canceladaPor().id(), ficha.canceladaPor().nome()),
        ficha.motivoCancelamento(),
        ficha.historico() == null
            ? null
            : ficha.historico().stream()
                .map(e -> new EventoResponse(e.acao(), e.usuario(), e.ocorridoEm(), e.detalhe()))
                .toList(),
        ficha.criadoEm(),
        ficha.atualizadoEm(),
        ficha.versao());
  }
}
