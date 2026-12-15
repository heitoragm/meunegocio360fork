package br.com.meunegocio360.core.venda.api;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import java.time.LocalDate;

/** Corpo de POST /vendas/{id}/confirmacao (RN-08). */
public record ConfirmarVendaRequest(
    @Schema(example = "0", description = "Versão lida na última consulta")
        @NotNull(message = "é obrigatória")
        @PositiveOrZero(message = "deve ser zero ou positiva")
        Long versao,
    @Schema(example = "3", description = "De 1 a 12; padrão 1")
        @Min(value = 1, message = "deve estar entre 1 e 12")
        @Max(value = 12, message = "deve estar entre 1 e 12")
        Integer parcelas,
    @Schema(
            example = "2027-01-10",
            description = "AAAA-MM-DD; padrão: a data da venda; não pode ser anterior a ela")
        LocalDate primeiroVencimento) {}
