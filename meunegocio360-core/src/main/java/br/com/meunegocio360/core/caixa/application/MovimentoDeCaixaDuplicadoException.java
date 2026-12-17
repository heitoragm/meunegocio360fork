package br.com.meunegocio360.core.caixa.application;

import br.com.meunegocio360.core.shared.web.ApiException;
import org.springframework.http.HttpStatus;

/** RF-BE-008, RN-07: a unicidade do banco impediu um segundo movimento para a mesma baixa. */
public class MovimentoDeCaixaDuplicadoException extends ApiException {

  public MovimentoDeCaixaDuplicadoException() {
    super(
        HttpStatus.CONFLICT,
        "CASH_MOVEMENT_DUPLICATE",
        "movimento-de-caixa-duplicado",
        "Movimento de caixa duplicado",
        "Já existe um movimento de caixa para esta operação. Recarregue os dados e confira.");
  }
}
