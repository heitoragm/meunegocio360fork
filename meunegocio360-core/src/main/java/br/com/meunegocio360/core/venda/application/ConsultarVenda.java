package br.com.meunegocio360.core.venda.application;

import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** GET /vendas/{id}: em qualquer status, com itens e histórico de auditoria (RN-11, RN-12). */
@Service
public class ConsultarVenda {

  private final VendasDaEmpresa vendasDaEmpresa;
  private final FichasDaVenda fichas;

  ConsultarVenda(VendasDaEmpresa vendasDaEmpresa, FichasDaVenda fichas) {
    this.vendasDaEmpresa = vendasDaEmpresa;
    this.fichas = fichas;
  }

  @Transactional(readOnly = true)
  public FichaDaVenda executar(UUID id) {
    return fichas.completa(vendasDaEmpresa.paraLeitura(id));
  }
}
