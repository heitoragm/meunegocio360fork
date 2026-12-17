package br.com.meunegocio360.core.contasreceber.domain;

/** Situação gravada. {@code VENCIDA} não existe aqui: é derivada da data (RN-03). */
public enum StatusDaConta {
  ABERTA,
  PAGA,
  CANCELADA
}
