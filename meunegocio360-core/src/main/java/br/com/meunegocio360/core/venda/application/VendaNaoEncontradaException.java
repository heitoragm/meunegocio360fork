package br.com.meunegocio360.core.venda.application;

import br.com.meunegocio360.core.shared.web.ApiException;
import org.springframework.http.HttpStatus;

/** Venda inexistente na empresa ativa (inclusive a de outra empresa, que não é visível). */
public class VendaNaoEncontradaException extends ApiException {

  public VendaNaoEncontradaException() {
    super(
        HttpStatus.NOT_FOUND,
        "SALE_NOT_FOUND",
        "venda-nao-encontrada",
        "Venda não encontrada",
        "A venda informada não existe.");
  }
}
