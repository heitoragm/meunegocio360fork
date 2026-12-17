package br.com.meunegocio360.core.contasreceber.domain;

/** Situação efetiva mostrada pela API: a gravada mais a derivada {@code VENCIDA} (RN-03). */
public enum SituacaoDaConta {
  ABERTA,
  VENCIDA,
  PAGA,
  CANCELADA
}
