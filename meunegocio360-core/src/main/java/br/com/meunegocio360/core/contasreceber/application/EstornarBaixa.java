package br.com.meunegocio360.core.contasreceber.application;

import br.com.meunegocio360.core.caixa.application.RegistrarMovimentoCaixa;
import br.com.meunegocio360.core.contasreceber.domain.ContaReceber;
import br.com.meunegocio360.core.contasreceber.domain.ContaReceberRepository;
import br.com.meunegocio360.core.contasreceber.domain.StatusDaConta;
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
 * POST /contas-receber/{id}/estorno (RN-08): só conta paga. Cria uma saída que estorna a entrada,
 * sem alterar o movimento original, e reabre a conta, tudo na mesma transação.
 */
@Service
public class EstornarBaixa {

  private static final Logger log = LoggerFactory.getLogger(EstornarBaixa.class);

  private final ContaReceberRepository contas;
  private final ContasDaEmpresa contasDaEmpresa;
  private final RegistrarMovimentoCaixa caixa;
  private final AuditoriaDaConta auditoria;
  private final FichasDaConta fichas;
  private final Clock clock;

  EstornarBaixa(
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
  public FichaDaConta executar(UUID id, long versao, String motivo, UUID usuarioId) {
    ContaReceber conta = contasDaEmpresa.paraEscrita(id);
    if (!conta.estaEm(StatusDaConta.PAGA)) {
      throw new ContaComStatusInvalidoException();
    }
    if (!conta.estaNaVersao(versao)) {
      throw new VersaoDesatualizadaException();
    }
    LocalDate hoje = contasDaEmpresa.hoje();
    Instant agora = clock.instant();
    int baixaEstornada = conta.getSequenciaBaixa();
    conta.estornarBaixa(agora);
    contas.saveAndFlush(conta);
    caixa.estornarBaixa(
        conta.getEmpresaId(),
        conta.getId(),
        baixaEstornada,
        hoje,
        conta.getDescricao(),
        usuarioId,
        agora);
    auditoria.registrar(conta, AuditoriaDaConta.ESTORNADA, usuarioId, motivo, agora);
    log.info("Baixa estornada contaId={}", conta.getId());
    return fichas.completa(conta, hoje);
  }
}
