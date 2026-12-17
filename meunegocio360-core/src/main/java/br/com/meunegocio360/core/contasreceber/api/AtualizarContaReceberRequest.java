package br.com.meunegocio360.core.contasreceber.api;

import br.com.meunegocio360.core.contasreceber.application.DadosDaConta;
import br.com.meunegocio360.core.shared.web.Textos;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Corpo de PUT /contas-receber/{id}: os campos da conta mais a {@code versao} lida (RNF-BE-28). Em
 * conta de venda, cliente e valor precisam coincidir com os atuais (RN-09).
 */
public record AtualizarContaReceberRequest(
    @Schema(example = "6c1f0a52-3b7e-4f0e-9a3e-2f7a1d5b8c90") @NotNull(message = "é obrigatório")
        UUID clienteId,
    @Schema(example = "Serviço avulso")
        @NotBlank(message = "é obrigatória")
        @Size(min = 3, max = 200, message = "deve ter entre 3 e 200 caracteres")
        String descricao,
    @Schema(example = "250.00")
        @NotNull(message = "é obrigatório")
        @Pattern(regexp = CamposDaConta.FORMATO_VALOR, message = CamposDaConta.MENSAGEM_VALOR)
        String valor,
    @Schema(example = "2027-01-10", description = "AAAA-MM-DD") @NotNull(message = "é obrigatório")
        LocalDate vencimento,
    @Schema(example = "0", description = "Versão lida na última consulta")
        @NotNull(message = "é obrigatória")
        @PositiveOrZero(message = "deve ser zero ou positiva")
        Long versao) {

  public AtualizarContaReceberRequest {
    descricao = Textos.aparar(descricao);
  }

  DadosDaConta paraDados() {
    return new DadosDaConta(
        clienteId, descricao, valor == null ? null : CamposDaConta.valor(valor), vencimento);
  }
}
