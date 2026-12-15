package br.com.meunegocio360.core.venda.application;

import br.com.meunegocio360.core.shared.web.VersaoDesatualizadaException;
import br.com.meunegocio360.core.venda.domain.DadosDoItemDaVenda;
import br.com.meunegocio360.core.venda.domain.StatusVenda;
import br.com.meunegocio360.core.venda.domain.Venda;
import br.com.meunegocio360.core.venda.domain.VendaRepository;
import java.time.Clock;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * PUT /vendas/{id}: edita o rascunho e substitui TODOS os itens (RN-06). O status é conferido antes
 * da versão: uma venda confirmada responde {@code SALE_INVALID_STATUS} mesmo com versão antiga.
 */
@Service
public class AtualizarVenda {

  private final VendaRepository vendas;
  private final VendasDaEmpresa vendasDaEmpresa;
  private final MontadorDeItensDaVenda montador;
  private final FichasDaVenda fichas;
  private final Clock clock;

  AtualizarVenda(
      VendaRepository vendas,
      VendasDaEmpresa vendasDaEmpresa,
      MontadorDeItensDaVenda montador,
      FichasDaVenda fichas,
      Clock clock) {
    this.vendas = vendas;
    this.vendasDaEmpresa = vendasDaEmpresa;
    this.montador = montador;
    this.fichas = fichas;
    this.clock = clock;
  }

  @Transactional
  public FichaDaVenda executar(UUID id, DadosDaVenda dados, long versao) {
    Venda venda = vendasDaEmpresa.paraEscrita(id);
    if (!venda.estaEm(StatusVenda.RASCUNHO)) {
      throw new VendaComStatusInvalidoException();
    }
    if (!venda.estaNaVersao(versao)) {
      throw new VersaoDesatualizadaException();
    }
    montador.validarCliente(dados.clienteId());
    List<DadosDoItemDaVenda> itens = montador.montar(dados.itens());
    LocalDate data = dados.dataVenda() != null ? dados.dataVenda() : vendasDaEmpresa.hoje();
    venda.atualizarRascunho(dados.clienteId(), data, dados.observacao(), itens, clock.instant());
    return fichas.completa(vendas.saveAndFlush(venda));
  }
}
