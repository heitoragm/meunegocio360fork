package br.com.meunegocio360.core.venda.api;

import br.com.meunegocio360.core.venda.application.ItemPedido;
import java.math.BigDecimal;
import java.util.List;

/**
 * Regras de formato comuns à criação e à edição de vendas e conversão dos valores, que trafegam
 * como decimais em string (RNF-033), nunca como número de ponto flutuante.
 */
final class CamposDaVenda {

  /** Maior que zero, até 6 inteiros e 3 decimais, com ponto: máximo 999999.999 (RN-03). */
  static final String FORMATO_QUANTIDADE = "(?!0+(\\.0+)?$)\\d{1,6}(\\.\\d{1,3})?";

  static final String MENSAGEM_QUANTIDADE =
      "deve ser um decimal maior que zero em string, com ponto e até 3 casas"
          + " (ex.: \"2.500\"), até 999999.999";

  /** Não negativo, até 10 inteiros e 2 decimais, com ponto: máximo 9999999999.99 (RN-03). */
  static final String FORMATO_PRECO = "\\d{1,10}(\\.\\d{1,2})?";

  static final String MENSAGEM_PRECO =
      "deve ser um decimal não negativo em string, com ponto e até 2 casas (ex.: \"89.90\"),"
          + " até 9999999999.99";

  static final int MAXIMO_DE_ITENS = 100;

  private CamposDaVenda() {}

  /** O formato já foi validado: a conversão é exata, sem arredondamento. */
  static List<ItemPedido> itens(List<ItemVendaRequest> itens) {
    return itens.stream()
        .map(i ->
            new ItemPedido(
                i.itemCatalogoId(),
                new BigDecimal(i.quantidade()),
                i.precoUnitario() == null ? null : new BigDecimal(i.precoUnitario())))
        .toList();
  }

  /** Sempre com 2 casas, sem notação científica: {@code "224.75"}, {@code "0.00"}. */
  static String dinheiro(BigDecimal valor) {
    return valor.setScale(2).toPlainString();
  }

  /** Sempre com 3 casas: {@code "2.500"}, {@code "1.000"}. */
  static String quantidade(BigDecimal valor) {
    return valor.setScale(3).toPlainString();
  }
}
