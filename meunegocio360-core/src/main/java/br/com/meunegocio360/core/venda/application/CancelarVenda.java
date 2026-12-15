package br.com.meunegocio360.core.venda.application;

import br.com.meunegocio360.core.shared.web.VersaoDesatualizadaException;
import br.com.meunegocio360.core.venda.domain.ContasReceberDaVenda;
import br.com.meunegocio360.core.venda.domain.StatusVenda;
import br.com.meunegocio360.core.venda.domain.Venda;
import br.com.meunegocio360.core.venda.domain.VendaComContasPagasException;
import br.com.meunegocio360.core.venda.domain.VendaRepository;
import java.time.Clock;
import java.time.Instant;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * POST /vendas/{id}/cancelamento (RN-10, RN-12). Não apaga nada: muda o status, registra a
 * auditoria e cancela as contas em aberto, tudo na mesma transação. Havendo conta paga, o
 * cancelamento é negado e nada é alterado.
 */
@Service
public class CancelarVenda {

  private static final Logger log = LoggerFactory.getLogger(CancelarVenda.class);

  private final VendaRepository vendas;
  private final VendasDaEmpresa vendasDaEmpresa;
  private final AuditoriaDaVenda auditoria;
  private final ObjectProvider<ContasReceberDaVenda> contas;
  private final FichasDaVenda fichas;
  private final Clock clock;

  CancelarVenda(
      VendaRepository vendas,
      VendasDaEmpresa vendasDaEmpresa,
      AuditoriaDaVenda auditoria,
      ObjectProvider<ContasReceberDaVenda> contas,
      FichasDaVenda fichas,
      Clock clock) {
    this.vendas = vendas;
    this.vendasDaEmpresa = vendasDaEmpresa;
    this.auditoria = auditoria;
    this.contas = contas;
    this.fichas = fichas;
    this.clock = clock;
  }

  @Transactional
  public FichaDaVenda executar(UUID id, long versao, String motivo, UUID usuarioId) {
    Venda venda = vendasDaEmpresa.paraEscrita(id);
    if (!venda.estaEm(StatusVenda.CONFIRMADA)) {
      throw new VendaComStatusInvalidoException();
    }
    if (!venda.estaNaVersao(versao)) {
      throw new VersaoDesatualizadaException();
    }
    Instant agora = clock.instant();
    venda.cancelar(motivo, usuarioId, agora);
    vendas.saveAndFlush(venda);
    auditoria.registrar(venda, AuditoriaDaVenda.CANCELADA, usuarioId, motivo, agora);
    try {
      contas
          .orderedStream()
          .forEach(c -> c.cancelarEmAberto(venda.getEmpresaId(), venda.getId(), usuarioId));
    } catch (VendaComContasPagasException erro) {
      throw new VendaComContasPagasNegadaException();
    }
    log.info("Venda cancelada vendaId={}", venda.getId());
    return fichas.completa(venda);
  }
}
