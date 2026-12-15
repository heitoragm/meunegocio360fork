package br.com.meunegocio360.core.venda.application;

import br.com.meunegocio360.core.shared.web.ApiException;
import org.springframework.http.HttpStatus;

/** RN-07: a confirmação exige ao menos um item. */
public class VendaSemItensException extends ApiException {

  public VendaSemItensException() {
    super(
        HttpStatus.UNPROCESSABLE_CONTENT,
        "SALE_WITHOUT_ITEMS",
        "venda-sem-itens",
        "Venda sem itens",
        "Inclua ao menos um item para confirmar a venda.");
  }
}
