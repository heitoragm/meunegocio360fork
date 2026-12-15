package br.com.meunegocio360.core.venda.domain;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

/**
 * Cálculo do total da venda, somente no servidor (RN-04, RNF-033): {@code totalItem = quantidade ×
 * precoUnitario}, arredondado a 2 casas com {@code HALF_UP} POR ITEM, e {@code total = Σ
 * totalItem}. Usa {@link BigDecimal}, nunca {@code double}.
 */
public final class CalculoDaVenda {

  /** Maior valor aceito para o total de um item e para o total da venda (NUMERIC(12,2)). */
  public static final BigDecimal LIMITE = new BigDecimal("9999999999.99");

  private CalculoDaVenda() {}

  /** Total das linhas, na mesma ordem, e total da venda. */
  public record Resultado(List<BigDecimal> totaisDosItens, BigDecimal total) {}

  /** O total de um item ou da venda passou do limite do banco. */
  public static class LimiteExcedidoException extends RuntimeException {
    public LimiteExcedidoException() {
      super("Total acima do limite de 9999999999.99", null, false, false);
    }
  }

  public static BigDecimal totalDoItem(BigDecimal quantidade, BigDecimal precoUnitario) {
    BigDecimal total = quantidade.multiply(precoUnitario).setScale(2, RoundingMode.HALF_UP);
    if (total.compareTo(LIMITE) > 0) {
      throw new LimiteExcedidoException();
    }
    return total;
  }

  public static Resultado calcular(List<DadosDoItemDaVenda> itens) {
    List<BigDecimal> totais =
        itens.stream().map(i -> totalDoItem(i.quantidade(), i.precoUnitario())).toList();
    BigDecimal total = totais.stream().reduce(BigDecimal.ZERO, BigDecimal::add);
    if (total.compareTo(LIMITE) > 0) {
      throw new LimiteExcedidoException();
    }
    return new Resultado(totais, total.setScale(2, RoundingMode.HALF_UP));
  }
}
