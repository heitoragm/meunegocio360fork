package br.com.meunegocio360.core.contasreceber.application;

import br.com.meunegocio360.core.contasreceber.domain.ContaReceber;
import br.com.meunegocio360.core.contasreceber.domain.ContaReceberRepository;
import br.com.meunegocio360.core.contasreceber.domain.StatusDaConta;
import br.com.meunegocio360.core.shared.web.VersaoDesatualizadaException;
import java.time.Clock;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * PUT /contas-receber/{id}: só conta aberta ou vencida (RN-09). Conta manual altera cliente,
 * descrição, valor e vencimento; conta de venda, apenas vencimento e descrição.
 */
@Service
public class EditarConta {

  private final ContaReceberRepository contas;
  private final ContasDaEmpresa contasDaEmpresa;
  private final ValidadorDeClienteDaConta validador;
  private final FichasDaConta fichas;
  private final Clock clock;

  EditarConta(
      ContaReceberRepository contas,
      ContasDaEmpresa contasDaEmpresa,
      ValidadorDeClienteDaConta validador,
      FichasDaConta fichas,
      Clock clock) {
    this.contas = contas;
    this.contasDaEmpresa = contasDaEmpresa;
    this.validador = validador;
    this.fichas = fichas;
    this.clock = clock;
  }

  @Transactional
  public FichaDaConta executar(UUID id, DadosDaConta dados, long versao) {
    ContaReceber conta = contasDaEmpresa.paraEscrita(id);
    if (!conta.estaEm(StatusDaConta.ABERTA)) {
      throw new ContaComStatusInvalidoException();
    }
    if (!conta.estaNaVersao(versao)) {
      throw new VersaoDesatualizadaException();
    }
    if (conta.eDeVenda()) {
      boolean mudouClienteOuValor =
          !conta.getClienteId().equals(dados.clienteId())
              || conta.getValor().compareTo(dados.valor()) != 0;
      if (mudouClienteOuValor) {
        throw ContaDeVendaException.aoEditar();
      }
    } else if (!conta.getClienteId().equals(dados.clienteId())) {
      validador.exigirAtivo(dados.clienteId());
    }
    conta.editar(
        dados.clienteId(), dados.descricao(), dados.valor(), dados.vencimento(), clock.instant());
    contas.saveAndFlush(conta);
    return fichas.completa(conta, contasDaEmpresa.hoje());
  }
}
