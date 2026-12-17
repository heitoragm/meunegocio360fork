package br.com.meunegocio360.core.contasreceber.api;

import br.com.meunegocio360.core.contasreceber.application.TotalDaSituacao;
import br.com.meunegocio360.core.contasreceber.domain.SituacaoDaConta;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.LinkedHashMap;
import java.util.Map;

/** Totais por situação efetiva: {@code {"ABERTA": {"quantidade": 3, "total": "450.00"}, ...}}. */
final class ResumoDasContasResponse {

  private ResumoDasContasResponse() {}

  record TotalResponse(
      @Schema(example = "3") long quantidade, @Schema(example = "450.00") String total) {}

  static Map<String, TotalResponse> de(Map<SituacaoDaConta, TotalDaSituacao> resumo) {
    Map<String, TotalResponse> resposta = new LinkedHashMap<>();
    resumo.forEach((situacao, total) ->
        resposta.put(
            situacao.name(),
            new TotalResponse(total.quantidade(), CamposDaConta.dinheiro(total.total()))));
    return resposta;
  }
}
