package br.com.meunegocio360.core.venda.application;

import br.com.meunegocio360.core.shared.web.ApiException;
import org.springframework.http.HttpStatus;

/** RN-07: a conta a receber exige valor positivo. */
public class VendaComTotalZeradoException extends ApiException {

  public VendaComTotalZeradoException() {
    super(
        HttpStatus.UNPROCESSABLE_CONTENT,
        "SALE_TOTAL_ZERO",
        "venda-com-total-zerado",
        "Venda com total zero",
        "O total da venda deve ser maior que zero para confirmá-la.");
  }
}
