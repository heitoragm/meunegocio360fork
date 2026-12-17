package br.com.meunegocio360.core.contasreceber.application;

import br.com.meunegocio360.core.shared.web.ApiException;
import org.springframework.http.HttpStatus;

/** RN-03: operação incompatível com a situação da conta (baixar paga, estornar aberta, etc.). */
public class ContaComStatusInvalidoException extends ApiException {

  public ContaComStatusInvalidoException() {
    super(
        HttpStatus.UNPROCESSABLE_CONTENT,
        "RECEIVABLE_INVALID_STATUS",
        "conta-receber-com-status-invalido",
        "Operação incompatível com a situação da conta",
        "A operação não é permitida para a situação atual da conta a receber.");
  }
}
