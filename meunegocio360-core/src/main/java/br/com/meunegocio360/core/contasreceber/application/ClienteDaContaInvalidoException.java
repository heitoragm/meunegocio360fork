package br.com.meunegocio360.core.contasreceber.application;

import br.com.meunegocio360.core.shared.web.ApiException;
import br.com.meunegocio360.core.shared.web.GlobalExceptionHandler.ErroDeCampo;
import java.util.List;
import org.springframework.http.HttpStatus;

/** RN-02: cliente inexistente na empresa ou inativo. */
public class ClienteDaContaInvalidoException extends ApiException {

  public ClienteDaContaInvalidoException() {
    super(
        HttpStatus.UNPROCESSABLE_CONTENT,
        "CUSTOMER_INVALID",
        "cliente-invalido",
        "Cliente inválido",
        "O cliente informado não existe ou está inativo.",
        List.of(new ErroDeCampo("clienteId", "deve ser um cliente ativo da empresa")));
  }
}
