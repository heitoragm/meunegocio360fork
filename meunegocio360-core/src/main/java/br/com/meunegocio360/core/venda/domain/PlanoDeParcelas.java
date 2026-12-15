package br.com.meunegocio360.core.venda.domain;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * Divisão da venda em parcelas (RN-08). Cada parcela vale {@code total ÷ n} truncado em centavos e
 * a última absorve a diferença, de modo que a soma é exatamente o total. Cada vencimento cai no
 * mesmo dia do mês seguinte ao anterior (último dia do mês quando o dia não existe), sempre
 * calculado a partir do primeiro vencimento: 31/01 → 28/02 → 31/03, sem "arrastar" o dia 28.
 */
public final class PlanoDeParcelas {

  public static final int MAXIMO_DE_PARCELAS = 12;

  private PlanoDeParcelas() {}

  public static List<ParcelaAReceber> dividir(
      BigDecimal total, int parcelas, LocalDate primeiroVencimento) {
    if (parcelas < 1 || parcelas > MAXIMO_DE_PARCELAS) {
      throw new IllegalArgumentException("parcelas deve estar entre 1 e " + MAXIMO_DE_PARCELAS);
    }
    BigDecimal base =
        total.divide(BigDecimal.valueOf(parcelas), 2, RoundingMode.DOWN); // trunca em centavos
    BigDecimal somaDasAnteriores = base.multiply(BigDecimal.valueOf(parcelas - 1L));
    List<ParcelaAReceber> plano = new ArrayList<>(parcelas);
    for (int i = 0; i < parcelas; i++) {
      BigDecimal valor = i == parcelas - 1 ? total.subtract(somaDasAnteriores) : base;
      plano.add(new ParcelaAReceber(i + 1, parcelas, valor, primeiroVencimento.plusMonths(i)));
    }
    return plano;
  }
}
