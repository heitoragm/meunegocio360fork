package br.com.meunegocio360.core.contasreceber.domain;

/**
 * Filtro {@code status} da listagem (RN-13), traduzido para o que o banco entende: a situação
 * gravada e se o vencimento deve ser anterior a hoje ({@code VENCIDA}) ou de hoje em diante.
 */
public enum FiltroDeSituacao {
  ABERTA(StatusDaConta.ABERTA, false, true),
  VENCIDA(StatusDaConta.ABERTA, true, false),
  PAGA(StatusDaConta.PAGA, false, false),
  CANCELADA(StatusDaConta.CANCELADA, false, false),
  EM_ABERTO(StatusDaConta.ABERTA, false, false),
  TODAS(null, false, false);

  private final StatusDaConta status;
  private final boolean somenteVencidas;
  private final boolean somenteAVencer;

  FiltroDeSituacao(StatusDaConta status, boolean somenteVencidas, boolean somenteAVencer) {
    this.status = status;
    this.somenteVencidas = somenteVencidas;
    this.somenteAVencer = somenteAVencer;
  }

  /** Situação gravada, ou {@code null} quando não filtra. */
  public StatusDaConta status() {
    return status;
  }

  public boolean somenteVencidas() {
    return somenteVencidas;
  }

  public boolean somenteAVencer() {
    return somenteAVencer;
  }
}
