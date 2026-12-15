package br.com.meunegocio360.core.venda.domain;

/**
 * Lançada pela implementação de {@link ContasReceberDaVenda} quando a venda tem conta já paga: o
 * financeiro deve estornar a baixa antes (RN-10). A feature de vendas a traduz em {@code
 * SALE_HAS_PAID_RECEIVABLES}.
 */
public class VendaComContasPagasException extends RuntimeException {

  public VendaComContasPagasException() {
    super("A venda possui conta a receber paga", null, false, false);
  }
}
