package br.com.meunegocio360.core.venda.application;

import br.com.meunegocio360.core.catalogo.domain.VerificadorVinculoItem;
import br.com.meunegocio360.core.venda.domain.VendaRepository;
import java.util.UUID;
import org.springframework.stereotype.Component;

/**
 * Registra o vínculo item → venda no ponto de extensão da feature {@code catalogo} (RF-BE-005,
 * RN-09; RF-BE-007, RN-13). Item usado em QUALQUER venda só pode ser inativado. Nenhuma linha de
 * {@code catalogo} foi alterada.
 */
@Component
class VerificadorVinculoItemDeVendas implements VerificadorVinculoItem {

  private final VendaRepository vendas;

  VerificadorVinculoItemDeVendas(VendaRepository vendas) {
    this.vendas = vendas;
  }

  @Override
  public boolean possuiVinculo(UUID empresaId, UUID itemId) {
    return vendas.existeVendaDoItem(empresaId, itemId);
  }
}
