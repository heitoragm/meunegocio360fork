package br.com.meunegocio360.core.contasreceber.application;

import br.com.meunegocio360.core.shared.web.ApiException;
import org.springframework.http.HttpStatus;

/** Conta inexistente na empresa ativa (inclusive a de outra empresa, que não existe aqui). */
public class ContaNaoEncontradaException extends ApiException {

  public ContaNaoEncontradaException() {
    super(
        HttpStatus.NOT_FOUND,
        "RECEIVABLE_NOT_FOUND",
        "conta-receber-nao-encontrada",
        "Conta a receber não encontrada",
        "A conta a receber informada não existe.");
  }
}
