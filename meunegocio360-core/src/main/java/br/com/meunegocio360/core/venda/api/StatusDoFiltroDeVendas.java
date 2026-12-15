package br.com.meunegocio360.core.venda.api;

import br.com.meunegocio360.core.venda.domain.StatusVenda;

/** Filtro {@code status} da listagem: um status ou {@code TODAS}, o padrão (RN-11, RN-14). */
enum StatusDoFiltroDeVendas {
  RASCUNHO(StatusVenda.RASCUNHO),
  CONFIRMADA(StatusVenda.CONFIRMADA),
  CANCELADA(StatusVenda.CANCELADA),
  TODAS(null);

  private final StatusVenda status;

  StatusDoFiltroDeVendas(StatusVenda status) {
    this.status = status;
  }

  /** {@code null} quando não filtra pelo status. */
  StatusVenda status() {
    return status;
  }
}
