package br.com.meunegocio360.core.venda.application;

import br.com.meunegocio360.core.shared.web.ApiException;
import org.springframework.http.HttpStatus;

/** RN-10: cancelamento negado por conta paga. */
public class VendaComContasPagasNegadaException extends ApiException {

  public VendaComContasPagasNegadaException() {
    super(
        HttpStatus.UNPROCESSABLE_CONTENT,
        "SALE_HAS_PAID_RECEIVABLES",
        "venda-com-contas-pagas",
        "Venda com conta a receber paga",
        "A venda possui conta a receber paga. Estorne a baixa no financeiro antes de cancelar.");
  }
}
