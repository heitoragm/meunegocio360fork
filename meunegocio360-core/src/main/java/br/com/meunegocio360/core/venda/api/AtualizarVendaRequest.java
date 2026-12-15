package br.com.meunegocio360.core.venda.api;

import br.com.meunegocio360.core.shared.web.Textos;
import br.com.meunegocio360.core.venda.application.DadosDaVenda;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/**
 * Corpo de PUT /vendas/{id}: os campos do rascunho, com SUBSTITUIÇÃO COMPLETA dos itens, mais a
 * {@code versao} lida (RNF-BE-28).
 */
public record AtualizarVendaRequest(
    @Schema(example = "6c1f0a52-3b7e-4f0e-9a3e-2f7a1d5b8c90") @NotNull(message = "é obrigatório")
        UUID clienteId,
    @Schema(example = "2026-12-10", description = "AAAA-MM-DD; padrão: hoje no fuso da empresa")
        LocalDate dataVenda,
    @Schema(example = "Entrega na loja")
        @Size(max = 500, message = "deve ter no máximo 500 caracteres")
        String observacao,
    @Valid
        @Size(
            max = CamposDaVenda.MAXIMO_DE_ITENS,
            message = "deve ter no máximo " + CamposDaVenda.MAXIMO_DE_ITENS + " itens")
        List<ItemVendaRequest> itens,
    @Schema(example = "0", description = "Versão lida na última consulta")
        @NotNull(message = "é obrigatória")
        @PositiveOrZero(message = "deve ser zero ou positiva")
        Long versao) {

  public AtualizarVendaRequest {
    observacao = Textos.opcional(observacao);
    itens = itens == null ? List.of() : itens;
  }

  DadosDaVenda paraDados() {
    return new DadosDaVenda(clienteId, dataVenda, observacao, CamposDaVenda.itens(itens));
  }
}
