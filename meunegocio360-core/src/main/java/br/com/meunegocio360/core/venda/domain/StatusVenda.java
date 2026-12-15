package br.com.meunegocio360.core.venda.domain;

/** Máquina de estados da venda (RN-06): {@code RASCUNHO → CONFIRMADA → CANCELADA}. */
public enum StatusVenda {
  RASCUNHO,
  CONFIRMADA,
  CANCELADA
}
