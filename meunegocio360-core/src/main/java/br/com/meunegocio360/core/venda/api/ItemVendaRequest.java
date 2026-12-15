package br.com.meunegocio360.core.venda.api;

import br.com.meunegocio360.core.shared.web.Textos;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import java.util.UUID;

/** Linha de POST/PUT /vendas. Totais NUNCA vêm do cliente (RN-04); o preço é opcional (RN-03). */
public record ItemVendaRequest(
    @Schema(example = "9d3e7c10-5c2a-4a8e-8d1b-3a9f6e2b7c44") @NotNull(message = "é obrigatório")
        UUID itemCatalogoId,
    @Schema(example = "2.500", description = "Decimal em string, maior que zero, até 3 casas")
        @NotBlank(message = "é obrigatória")
        @Pattern(
            regexp = CamposDaVenda.FORMATO_QUANTIDADE,
            message = CamposDaVenda.MENSAGEM_QUANTIDADE)
        String quantidade,
    @Schema(
            example = "89.90",
            description = "Opcional; sem ele vale o preço atual do catálogo. Até 2 casas")
        @Pattern(regexp = CamposDaVenda.FORMATO_PRECO, message = CamposDaVenda.MENSAGEM_PRECO)
        String precoUnitario) {

  public ItemVendaRequest {
    quantidade = Textos.aparar(quantidade);
    precoUnitario = Textos.opcional(precoUnitario);
  }
}
