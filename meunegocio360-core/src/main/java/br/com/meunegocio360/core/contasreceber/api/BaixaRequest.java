package br.com.meunegocio360.core.contasreceber.api;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import java.time.LocalDate;

/**
 * Corpo de POST /contas-receber/{id}/baixa (RN-06). A data não pode ser futura no fuso da empresa.
 */
public record BaixaRequest(
    @Schema(example = "2026-12-12", description = "AAAA-MM-DD; não pode ser futura")
        @NotNull(message = "é obrigatória")
        LocalDate dataPagamento,
    @Schema(example = "0", description = "Versão lida na última consulta")
        @NotNull(message = "é obrigatória")
        @PositiveOrZero(message = "deve ser zero ou positiva")
        Long versao) {}
