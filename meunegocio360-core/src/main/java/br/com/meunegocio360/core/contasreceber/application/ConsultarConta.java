package br.com.meunegocio360.core.contasreceber.application;

import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** GET /contas-receber/{id}: em qualquer situação, com o histórico de auditoria. */
@Service
public class ConsultarConta {

  private final ContasDaEmpresa contasDaEmpresa;
  private final FichasDaConta fichas;

  ConsultarConta(ContasDaEmpresa contasDaEmpresa, FichasDaConta fichas) {
    this.contasDaEmpresa = contasDaEmpresa;
    this.fichas = fichas;
  }

  @Transactional(readOnly = true)
  public FichaDaConta executar(UUID id) {
    return fichas.completa(contasDaEmpresa.paraLeitura(id), contasDaEmpresa.hoje());
  }
}
