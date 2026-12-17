package br.com.meunegocio360.core.contasreceber.api;

import br.com.meunegocio360.core.shared.web.Textos;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

/**
 * Corpo de POST /contas-receber/{id}/estorno e /cancelamento: o motivo é obrigatório (RN-08,
 * RN-10).
 */
public record MotivoDaContaRequest(
    @Schema(example = "1", description = "Versão lida na última consulta")
        @NotNull(message = "é obrigatória")
        @PositiveOrZero(message = "deve ser zero ou positiva")
        Long versao,
    @Schema(example = "Lançamento em duplicidade")
        @NotBlank(message = "é obrigatório")
        @Size(min = 5, max = 300, message = "deve ter entre 5 e 300 caracteres")
        String motivo) {

  public MotivoDaContaRequest {
    motivo = Textos.aparar(motivo);
  }
}
