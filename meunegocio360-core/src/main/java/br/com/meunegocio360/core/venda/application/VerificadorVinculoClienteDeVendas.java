package br.com.meunegocio360.core.venda.application;

import br.com.meunegocio360.core.cliente.domain.VerificadorVinculoCliente;
import br.com.meunegocio360.core.venda.domain.VendaRepository;
import java.util.UUID;
import org.springframework.stereotype.Component;

/**
 * Registra o vínculo cliente → venda no ponto de extensão da feature {@code cliente} (RF-BE-003,
 * RN-06; RF-BE-007, RN-13). Cliente com QUALQUER venda (rascunho, confirmada ou cancelada) só pode
 * ser inativado. O bean é descoberto pelo Spring: nenhuma linha de {@code cliente} foi alterada.
 */
@Component
class VerificadorVinculoClienteDeVendas implements VerificadorVinculoCliente {

  private final VendaRepository vendas;

  VerificadorVinculoClienteDeVendas(VendaRepository vendas) {
    this.vendas = vendas;
  }

  @Override
  public boolean possuiVinculo(UUID empresaId, UUID clienteId) {
    return vendas.existeVendaDoCliente(empresaId, clienteId);
  }
}
