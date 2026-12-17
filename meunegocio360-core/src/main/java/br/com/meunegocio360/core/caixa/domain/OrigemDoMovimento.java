package br.com.meunegocio360.core.caixa.domain;

/** De onde vem o movimento de caixa. {@code ESTORNO} é o lançamento oposto a outro movimento. */
public enum OrigemDoMovimento {
  MANUAL,
  CONTA_RECEBER,
  CONTA_PAGAR,
  ESTORNO
}
