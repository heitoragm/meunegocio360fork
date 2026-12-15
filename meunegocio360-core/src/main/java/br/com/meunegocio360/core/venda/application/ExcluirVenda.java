package br.com.meunegocio360.core.venda.application;

import br.com.meunegocio360.core.venda.domain.StatusVenda;
import br.com.meunegocio360.core.venda.domain.Venda;
import br.com.meunegocio360.core.venda.domain.VendaRepository;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * DELETE /vendas/{id}: só rascunho, que não tem número nem auditoria (RN-06). Vendas confirmadas e
 * canceladas nunca são apagadas: o histórico é preservado.
 */
@Service
public class ExcluirVenda {

  private static final Logger log = LoggerFactory.getLogger(ExcluirVenda.class);

  private final VendaRepository vendas;
  private final VendasDaEmpresa vendasDaEmpresa;

  ExcluirVenda(VendaRepository vendas, VendasDaEmpresa vendasDaEmpresa) {
    this.vendas = vendas;
    this.vendasDaEmpresa = vendasDaEmpresa;
  }

  @Transactional
  public void executar(UUID id) {
    Venda venda = vendasDaEmpresa.paraEscrita(id);
    if (!venda.estaEm(StatusVenda.RASCUNHO)) {
      throw new VendaComStatusInvalidoException();
    }
    vendas.delete(venda);
    vendas.flush();
    log.info("Rascunho de venda excluído vendaId={}", id);
  }
}
