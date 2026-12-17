package br.com.meunegocio360.core.contasreceber.api;

import java.math.BigDecimal;

/**
 * Regras de formato do valor, que trafega como decimal em string (RNF-033), nunca como número de
 * ponto flutuante.
 */
final class CamposDaConta {

  /** Maior que zero, até 10 inteiros e 2 decimais, com ponto: máximo 9999999999.99 (RN-02). */
  static final String FORMATO_VALOR = "(?!0+(\\.0+)?$)\\d{1,10}(\\.\\d{1,2})?";

  static final String MENSAGEM_VALOR =
      "deve ser um decimal maior que zero em string, com ponto e até 2 casas (ex.: \"250.00\"),"
          + " até 9999999999.99";

  private CamposDaConta() {}

  /** O formato já foi validado: a conversão é exata, sem arredondamento. */
  static BigDecimal valor(String valor) {
    return new BigDecimal(valor);
  }

  /** Sempre com 2 casas, sem notação científica: {@code "250.00"}. */
  static String dinheiro(BigDecimal valor) {
    return valor.setScale(2).toPlainString();
  }
}
