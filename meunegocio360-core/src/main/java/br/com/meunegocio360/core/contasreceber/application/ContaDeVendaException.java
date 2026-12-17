package br.com.meunegocio360.core.contasreceber.application;

import br.com.meunegocio360.core.shared.web.ApiException;
import org.springframework.http.HttpStatus;

/** RN-09 e RN-10: valor, cliente e cancelamento de conta de venda só mudam pela venda. */
public class ContaDeVendaException extends ApiException {

  public ContaDeVendaException(String detalhe) {
    super(
        HttpStatus.UNPROCESSABLE_CONTENT,
        "RECEIVABLE_LINKED_TO_SALE",
        "conta-receber-vinculada-a-venda",
        "Conta vinculada a uma venda",
        detalhe);
  }

  public static ContaDeVendaException aoCancelar() {
    return new ContaDeVendaException(
        "A conta foi gerada por uma venda: ela só é cancelada pelo cancelamento da venda.");
  }

  public static ContaDeVendaException aoEditar() {
    return new ContaDeVendaException(
        "O valor e o cliente da conta vêm da venda: apenas o vencimento e a descrição podem"
            + " ser alterados.");
  }
}
