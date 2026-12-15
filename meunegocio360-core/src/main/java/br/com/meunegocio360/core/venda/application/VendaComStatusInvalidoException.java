package br.com.meunegocio360.core.venda.application;

import br.com.meunegocio360.core.shared.web.ApiException;
import org.springframework.http.HttpStatus;

/** RN-06: edição, exclusão, confirmação ou cancelamento fora do status permitido. */
public class VendaComStatusInvalidoException extends ApiException {

  public VendaComStatusInvalidoException() {
    super(
        HttpStatus.UNPROCESSABLE_CONTENT,
        "SALE_INVALID_STATUS",
        "venda-com-status-invalido",
        "Operação incompatível com o status da venda",
        "A operação não é permitida para o status atual da venda.");
  }
}
