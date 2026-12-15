package br.com.meunegocio360.core.venda.domain;

import java.math.BigDecimal;
import java.time.LocalDate;

/** Parcela calculada na confirmação e entregue à porta {@link ContasReceberDaVenda}. */
public record ParcelaAReceber(
    int numero, int totalDeParcelas, BigDecimal valor, LocalDate vencimento) {}
