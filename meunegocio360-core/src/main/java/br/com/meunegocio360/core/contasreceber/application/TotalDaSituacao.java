package br.com.meunegocio360.core.contasreceber.application;

import java.math.BigDecimal;

/** Quantidade e soma dos valores das contas de uma situação efetiva (RN-12). */
public record TotalDaSituacao(long quantidade, BigDecimal total) {}
