package br.com.meunegocio360.core.venda.application;

import br.com.meunegocio360.core.empresa.application.ConsultarEmpresaAtiva;
import br.com.meunegocio360.core.empresa.application.EmpresaAtiva;
import br.com.meunegocio360.core.venda.domain.Venda;
import br.com.meunegocio360.core.venda.domain.VendaRepository;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Component;

/**
 * Acesso às vendas sempre dentro da empresa ativa (RN-01, RNF-096). A empresa vem de {@link
 * EmpresaAtiva}, nunca da requisição; uma venda de outra empresa simplesmente não existe aqui.
 */
@Component
class VendasDaEmpresa {

  private final VendaRepository vendas;
  private final EmpresaAtiva empresaAtiva;
  private final ConsultarEmpresaAtiva consultarEmpresaAtiva;
  private final Clock clock;

  VendasDaEmpresa(
      VendaRepository vendas,
      EmpresaAtiva empresaAtiva,
      ConsultarEmpresaAtiva consultarEmpresaAtiva,
      Clock clock) {
    this.vendas = vendas;
    this.empresaAtiva = empresaAtiva;
    this.consultarEmpresaAtiva = consultarEmpresaAtiva;
    this.clock = clock;
  }

  /** Para escrita: sem empresa ativa, 422 COMPANY_NOT_ACTIVE. */
  UUID empresaParaEscrita() {
    return empresaAtiva.exigirId();
  }

  /** Para leitura: sem empresa ativa não há vendas visíveis. */
  Optional<UUID> empresaParaLeitura() {
    return empresaAtiva.buscarId();
  }

  Venda paraLeitura(UUID vendaId) {
    return empresaParaLeitura()
        .flatMap(empresaId -> vendas.findByIdAndEmpresaId(vendaId, empresaId))
        .orElseThrow(VendaNaoEncontradaException::new);
  }

  Venda paraEscrita(UUID vendaId) {
    return vendas
        .findByIdAndEmpresaId(vendaId, empresaParaEscrita())
        .orElseThrow(VendaNaoEncontradaException::new);
  }

  /** Hoje no fuso da empresa (RF-BE-002, RN-05): a data padrão da venda. */
  LocalDate hoje() {
    ZoneId fuso = ZoneId.of(consultarEmpresaAtiva.executar().fusoHorario());
    return LocalDate.now(clock.withZone(fuso));
  }
}
