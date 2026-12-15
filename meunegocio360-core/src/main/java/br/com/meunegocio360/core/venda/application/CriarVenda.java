package br.com.meunegocio360.core.venda.application;

import br.com.meunegocio360.core.venda.domain.DadosDoItemDaVenda;
import br.com.meunegocio360.core.venda.domain.Venda;
import br.com.meunegocio360.core.venda.domain.VendaRepository;
import java.time.Clock;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** POST /vendas: cria o rascunho, que pode ter 0 itens e não recebe número (RN-03, RN-09). */
@Service
public class CriarVenda {

  private static final Logger log = LoggerFactory.getLogger(CriarVenda.class);

  private final VendaRepository vendas;
  private final VendasDaEmpresa vendasDaEmpresa;
  private final MontadorDeItensDaVenda montador;
  private final FichasDaVenda fichas;
  private final Clock clock;

  CriarVenda(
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
  public FichaDaVenda executar(DadosDaVenda dados) {
    UUID empresaId = vendasDaEmpresa.empresaParaEscrita();
    montador.validarCliente(dados.clienteId());
    List<DadosDoItemDaVenda> itens = montador.montar(dados.itens());
    LocalDate data = dados.dataVenda() != null ? dados.dataVenda() : vendasDaEmpresa.hoje();
    Venda venda =
        vendas.saveAndFlush(
            Venda.novo(
                empresaId, dados.clienteId(), data, dados.observacao(), itens, clock.instant()));
    log.info("Venda criada vendaId={}", venda.getId());
    return fichas.completa(venda);
  }
}
