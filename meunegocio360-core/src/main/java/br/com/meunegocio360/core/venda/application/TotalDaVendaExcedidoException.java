package br.com.meunegocio360.core.venda.application;

import br.com.meunegocio360.core.shared.web.ApiException;
import org.springframework.http.HttpStatus;

/** RN-04: total de item ou da venda acima do limite. */
public class TotalDaVendaExcedidoException extends ApiException {

  public TotalDaVendaExcedidoException() {
    super(
        HttpStatus.UNPROCESSABLE_CONTENT,
        "SALE_TOTAL_LIMIT_EXCEEDED",
        "limite-do-total-da-venda",
        "Total acima do limite",
        "O total de um item ou da venda excede 9999999999.99.");
  }
}
