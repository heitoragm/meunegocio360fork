package br.com.meunegocio360.core.contasreceber.application;

import br.com.meunegocio360.core.contasreceber.domain.ContaReceber;
import br.com.meunegocio360.core.contasreceber.domain.ContaReceberRepository;
import java.time.Clock;
import java.time.Instant;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** POST /contas-receber: lançamento manual (RN-01, RN-02, RN-04, RN-15). */
@Service
public class LancarConta {

  private static final Logger log = LoggerFactory.getLogger(LancarConta.class);

  private final ContaReceberRepository contas;
  private final ContasDaEmpresa contasDaEmpresa;
  private final ValidadorDeClienteDaConta validador;
  private final AuditoriaDaConta auditoria;
  private final FichasDaConta fichas;
  private final Clock clock;

  LancarConta(
      ContaReceberRepository contas,
      ContasDaEmpresa contasDaEmpresa,
      ValidadorDeClienteDaConta validador,
      AuditoriaDaConta auditoria,
      FichasDaConta fichas,
      Clock clock) {
    this.contas = contas;
    this.contasDaEmpresa = contasDaEmpresa;
    this.validador = validador;
    this.auditoria = auditoria;
    this.fichas = fichas;
    this.clock = clock;
  }

  @Transactional
  public FichaDaConta executar(DadosDaConta dados, UUID usuarioId) {
    UUID empresaId = contasDaEmpresa.empresaParaEscrita();
    validador.exigirAtivo(dados.clienteId());
    Instant agora = clock.instant();
    ContaReceber conta =
        contas.saveAndFlush(
            ContaReceber.manual(
                empresaId,
                dados.clienteId(),
                dados.descricao(),
                dados.valor(),
                dados.vencimento(),
                agora));
    auditoria.registrar(conta, AuditoriaDaConta.CRIADA, usuarioId, null, agora);
    log.info("Conta a receber lançada contaId={}", conta.getId());
    return fichas.completa(conta, contasDaEmpresa.hoje());
  }
}
