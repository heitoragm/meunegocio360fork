package br.com.meunegocio360.core.contasreceber.application;

import br.com.meunegocio360.core.cliente.domain.VerificadorVinculoCliente;
import br.com.meunegocio360.core.contasreceber.domain.ContaReceberRepository;
import java.util.UUID;
import org.springframework.stereotype.Component;

/**
 * Registra o vínculo cliente → conta a receber no ponto de extensão da feature {@code cliente}
 * (RN-14, RNF-097). Cliente com conta em QUALQUER situação só pode ser inativado. O bean é
 * descoberto pelo Spring: nenhuma linha de {@code cliente} foi alterada para isso.
 */
@Component
class VerificadorVinculoClienteDeContas implements VerificadorVinculoCliente {

  private final ContaReceberRepository contas;

  VerificadorVinculoClienteDeContas(ContaReceberRepository contas) {
    this.contas = contas;
  }

  @Override
  public boolean possuiVinculo(UUID empresaId, UUID clienteId) {
    return contas.existsByEmpresaIdAndClienteId(empresaId, clienteId);
  }
}
