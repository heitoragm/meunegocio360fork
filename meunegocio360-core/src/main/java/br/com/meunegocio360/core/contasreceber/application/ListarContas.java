package br.com.meunegocio360.core.contasreceber.application;

import br.com.meunegocio360.core.contasreceber.domain.ContaReceberRepository;
import br.com.meunegocio360.core.contasreceber.domain.FiltroDeSituacao;
import br.com.meunegocio360.core.contasreceber.domain.OrigemDaConta;
import br.com.meunegocio360.core.shared.web.ParametroInvalidoException;
import java.time.LocalDate;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * GET /contas-receber (RN-13): filtros combinados por E, todos no banco. O padrão é {@code
 * EM_ABERTO}, ordenado por vencimento. Sem empresa ativa, página vazia.
 */
@Service
public class ListarContas {

  static final LocalDate SEM_LIMITE_INFERIOR = LocalDate.of(1900, 1, 1);
  static final LocalDate SEM_LIMITE_SUPERIOR = LocalDate.of(9999, 12, 31);

  private final ContaReceberRepository contas;
  private final ContasDaEmpresa contasDaEmpresa;
  private final BuscaDeContas busca;
  private final FichasDaConta fichas;

  ListarContas(
      ContaReceberRepository contas,
      ContasDaEmpresa contasDaEmpresa,
      BuscaDeContas busca,
      FichasDaConta fichas) {
    this.contas = contas;
    this.contasDaEmpresa = contasDaEmpresa;
    this.busca = busca;
    this.fichas = fichas;
  }

  /**
   * @param vencimentoDe início inclusivo, ou {@code null}
   * @param vencimentoAte fim inclusivo, ou {@code null}
   */
  @Transactional(readOnly = true)
  public Page<FichaDaConta> executar(
      String q,
      FiltroDeSituacao situacao,
      UUID clienteId,
      OrigemDaConta origem,
      UUID vendaId,
      LocalDate vencimentoDe,
      LocalDate vencimentoAte,
      Pageable pagina) {
    conferirIntervalo(vencimentoDe, vencimentoAte);
    BuscaDeContas.Termo termo = busca.de(q);
    return contasDaEmpresa
        .empresaParaLeitura()
        .map(empresaId -> {
          LocalDate hoje = contasDaEmpresa.hoje();
          return fichas.resumos(
              contas.buscar(
                  empresaId,
                  situacao.status(),
                  situacao.somenteVencidas(),
                  situacao.somenteAVencer(),
                  hoje,
                  clienteId,
                  origem,
                  vendaId,
                  vencimentoDe != null ? vencimentoDe : SEM_LIMITE_INFERIOR,
                  vencimentoAte != null ? vencimentoAte : SEM_LIMITE_SUPERIOR,
                  termo.comBusca(),
                  termo.padrao(),
                  termo.clienteIds(),
                  pagina),
              hoje,
              termo.clientes());
        })
        .orElseGet(() -> Page.empty(pagina));
  }

  static void conferirIntervalo(LocalDate de, LocalDate ate) {
    if (de != null && ate != null && de.isAfter(ate)) {
      throw new ParametroInvalidoException(
          "vencimentoDe", "não pode ser posterior a vencimentoAte");
    }
  }
}
