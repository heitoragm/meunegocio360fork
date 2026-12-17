package br.com.meunegocio360.core.contasreceber.application;

import br.com.meunegocio360.core.caixa.application.RegistrarMovimentoCaixa;
import br.com.meunegocio360.core.contasreceber.domain.ContaReceber;
import br.com.meunegocio360.core.contasreceber.domain.ContaReceberRepository;
import br.com.meunegocio360.core.contasreceber.domain.StatusDaConta;
import br.com.meunegocio360.core.shared.web.ParametroInvalidoException;
import br.com.meunegocio360.core.shared.web.VersaoDesatualizadaException;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * POST /contas-receber/{id}/baixa (RN-06, RN-07). Na MESMA transação: conta paga, movimento de
 * entrada no caixa e auditoria. Baixa repetida falha por status; baixas simultâneas, pela versão.
 */
@Service
public class BaixarConta {

  private static final Logger log = LoggerFactory.getLogger(BaixarConta.class);

  private final ContaReceberRepository contas;
  private final ContasDaEmpresa contasDaEmpresa;
  private final RegistrarMovimentoCaixa caixa;
  private final AuditoriaDaConta auditoria;
  private final FichasDaConta fichas;
  private final Clock clock;

  BaixarConta(
      ContaReceberRepository contas,
      ContasDaEmpresa contasDaEmpresa,
      RegistrarMovimentoCaixa caixa,
      AuditoriaDaConta auditoria,
      FichasDaConta fichas,
      Clock clock) {
    this.contas = contas;
    this.contasDaEmpresa = contasDaEmpresa;
    this.caixa = caixa;
    this.auditoria = auditoria;
    this.fichas = fichas;
    this.clock = clock;
  }

  @Transactional
  public FichaDaConta executar(UUID id, LocalDate dataPagamento, long versao, UUID usuarioId) {
    ContaReceber conta = contasDaEmpresa.paraEscrita(id);
    if (!conta.estaEm(StatusDaConta.ABERTA)) {
      throw new ContaComStatusInvalidoException();
    }
    if (!conta.estaNaVersao(versao)) {
      throw new VersaoDesatualizadaException();
    }
    LocalDate hoje = contasDaEmpresa.hoje();
    if (dataPagamento.isAfter(hoje)) {
      throw new ParametroInvalidoException("dataPagamento", "não pode ser futura");
    }
    Instant agora = clock.instant();
    conta.baixar(dataPagamento, agora);
    contas.saveAndFlush(conta);
    caixa.entradaDaBaixa(
        conta.getEmpresaId(),
        conta.getValor(),
        dataPagamento,
        conta.getDescricao(),
        conta.getId(),
        conta.getSequenciaBaixa(),
        usuarioId,
        agora);
    auditoria.registrar(
        conta, AuditoriaDaConta.BAIXADA, usuarioId, "Pagamento em " + dataPagamento, agora);
    log.info("Conta a receber baixada contaId={}", conta.getId());
    return fichas.completa(conta, hoje);
  }
}
