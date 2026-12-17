package br.com.meunegocio360.core.contasreceber.application;

import br.com.meunegocio360.core.contasreceber.domain.ContaReceber;
import br.com.meunegocio360.core.contasreceber.domain.ContaReceberRepository;
import br.com.meunegocio360.core.empresa.application.ConsultarEmpresaAtiva;
import br.com.meunegocio360.core.empresa.application.EmpresaAtiva;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Component;

/**
 * Acesso às contas sempre dentro da empresa ativa (RN-01, RNF-096). A empresa vem de {@link
 * EmpresaAtiva}, nunca da requisição; uma conta de outra empresa simplesmente não existe aqui.
 */
@Component
class ContasDaEmpresa {

  private final ContaReceberRepository contas;
  private final EmpresaAtiva empresaAtiva;
  private final ConsultarEmpresaAtiva consultarEmpresaAtiva;
  private final Clock clock;

  ContasDaEmpresa(
      ContaReceberRepository contas,
      EmpresaAtiva empresaAtiva,
      ConsultarEmpresaAtiva consultarEmpresaAtiva,
      Clock clock) {
    this.contas = contas;
    this.empresaAtiva = empresaAtiva;
    this.consultarEmpresaAtiva = consultarEmpresaAtiva;
    this.clock = clock;
  }

  /** Para escrita: sem empresa ativa, 422 COMPANY_NOT_ACTIVE. */
  UUID empresaParaEscrita() {
    return empresaAtiva.exigirId();
  }

  /** Para leitura: sem empresa ativa não há contas visíveis. */
  Optional<UUID> empresaParaLeitura() {
    return empresaAtiva.buscarId();
  }

  ContaReceber paraLeitura(UUID contaId) {
    return empresaParaLeitura()
        .flatMap(empresaId -> contas.findByIdAndEmpresaId(contaId, empresaId))
        .orElseThrow(ContaNaoEncontradaException::new);
  }

  ContaReceber paraEscrita(UUID contaId) {
    return contas
        .findByIdAndEmpresaId(contaId, empresaParaEscrita())
        .orElseThrow(ContaNaoEncontradaException::new);
  }

  /** Hoje no fuso da empresa (RF-BE-002, RN-05): base da situação VENCIDA (RN-03). */
  LocalDate hoje() {
    ZoneId fuso = ZoneId.of(consultarEmpresaAtiva.executar().fusoHorario());
    return LocalDate.now(clock.withZone(fuso));
  }
}
