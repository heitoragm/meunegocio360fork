package br.com.meunegocio360.core.shared.numeracao.domain;

import java.util.UUID;

/**
 * Numeração sequencial por empresa e tipo (RF-BE-007, RN-09). O incremento é atômico no banco e
 * participa da transação do chamador: se ela for desfeita, o número volta a ficar disponível, sem
 * lacunas e sem repetição.
 */
public interface ContadorDeNumeracao {

  /** Reserva e devolve o próximo número (1, 2, 3…) da empresa para o tipo informado. */
  int proximo(UUID empresaId, String tipo);
}
