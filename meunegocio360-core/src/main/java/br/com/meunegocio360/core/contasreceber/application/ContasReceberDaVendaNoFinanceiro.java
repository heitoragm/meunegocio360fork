package br.com.meunegocio360.core.contasreceber.application;

import br.com.meunegocio360.core.contasreceber.domain.ContaReceber;
import br.com.meunegocio360.core.contasreceber.domain.ContaReceberRepository;
import br.com.meunegocio360.core.contasreceber.domain.StatusDaConta;
import br.com.meunegocio360.core.venda.domain.ContasReceberDaVenda;
import br.com.meunegocio360.core.venda.domain.ParcelaAReceber;
import br.com.meunegocio360.core.venda.domain.ResumoDaConta;
import br.com.meunegocio360.core.venda.domain.VendaComContasPagasException;
import br.com.meunegocio360.core.venda.domain.VendaConfirmada;
import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Implementação, no financeiro, da porta {@link ContasReceberDaVenda} (RN-05, RN-11). Roda sempre
 * dentro da transação da confirmação ou do cancelamento da venda: qualquer exceção desfaz tudo. A
 * feature {@code venda} não foi alterada.
 */
@Component
class ContasReceberDaVendaNoFinanceiro implements ContasReceberDaVenda {

  private static final String MOTIVO_DO_CANCELAMENTO = "Venda cancelada";
  private static final String DETALHE_DO_CANCELAMENTO = "Cancelamento da venda";

  private final ContaReceberRepository contas;
  private final AuditoriaDaConta auditoria;
  private final Clock clock;

  ContasReceberDaVendaNoFinanceiro(
      ContaReceberRepository contas, AuditoriaDaConta auditoria, Clock clock) {
    this.contas = contas;
    this.auditoria = auditoria;
    this.clock = clock;
  }

  @Override
  @Transactional(propagation = Propagation.MANDATORY)
  public List<ResumoDaConta> gerar(VendaConfirmada venda, List<ParcelaAReceber> parcelas) {
    Instant agora = clock.instant();
    return parcelas.stream()
        .map(parcela -> {
          ContaReceber conta =
              contas.saveAndFlush(
                  ContaReceber.daVenda(
                      venda.empresaId(),
                      venda.clienteId(),
                      venda.vendaId(),
                      venda.numero(),
                      parcela.numero(),
                      parcela.totalDeParcelas(),
                      parcela.valor(),
                      parcela.vencimento(),
                      agora));
          auditoria.registrar(conta, AuditoriaDaConta.CRIADA, venda.usuarioId(), null, agora);
          return resumo(conta);
        })
        .toList();
  }

  @Override
  @Transactional(propagation = Propagation.MANDATORY)
  public void cancelarEmAberto(UUID empresaId, UUID vendaId, UUID usuarioId) {
    List<ContaReceber> daVenda =
        contas.findByEmpresaIdAndVendaIdOrderByParcelaNumero(empresaId, vendaId);
    if (daVenda.stream().anyMatch(c -> c.estaEm(StatusDaConta.PAGA))) {
      throw new VendaComContasPagasException();
    }
    Instant agora = clock.instant();
    for (ContaReceber conta : daVenda) {
      if (conta.estaEm(StatusDaConta.ABERTA)) {
        conta.cancelar(MOTIVO_DO_CANCELAMENTO, usuarioId, agora);
        contas.saveAndFlush(conta);
        auditoria.registrar(
            conta, AuditoriaDaConta.CANCELADA, usuarioId, DETALHE_DO_CANCELAMENTO, agora);
      }
    }
  }

  @Override
  @Transactional(readOnly = true)
  public List<ResumoDaConta> resumir(UUID empresaId, UUID vendaId) {
    return contas.findByEmpresaIdAndVendaIdOrderByParcelaNumero(empresaId, vendaId).stream()
        .map(ContasReceberDaVendaNoFinanceiro::resumo)
        .toList();
  }

  private static ResumoDaConta resumo(ContaReceber conta) {
    return new ResumoDaConta(
        conta.getId(),
        conta.getParcelaNumero(),
        conta.getParcelaTotal(),
        conta.getValor(),
        conta.getVencimento());
  }
}
