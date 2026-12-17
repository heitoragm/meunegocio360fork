package br.com.meunegocio360.core.contasreceber.application;

import br.com.meunegocio360.core.contasreceber.domain.ContaReceberRepository;
import br.com.meunegocio360.core.contasreceber.domain.ContaReceberRepository.Total;
import br.com.meunegocio360.core.contasreceber.domain.ContaReceberRepository.TotalPorStatus;
import br.com.meunegocio360.core.contasreceber.domain.OrigemDaConta;
import br.com.meunegocio360.core.contasreceber.domain.SituacaoDaConta;
import br.com.meunegocio360.core.contasreceber.domain.StatusDaConta;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * GET /contas-receber/resumo (RN-12): totais por situação efetiva do conjunto filtrado, IGNORANDO o
 * filtro de status. As vencidas saem das abertas com vencimento anterior a hoje.
 */
@Service
public class ResumirContas {

  private final ContaReceberRepository contas;
  private final ContasDaEmpresa contasDaEmpresa;
  private final BuscaDeContas busca;

  ResumirContas(
      ContaReceberRepository contas, ContasDaEmpresa contasDaEmpresa, BuscaDeContas busca) {
    this.contas = contas;
    this.contasDaEmpresa = contasDaEmpresa;
    this.busca = busca;
  }

  @Transactional(readOnly = true)
  public Map<SituacaoDaConta, TotalDaSituacao> executar(
      String q,
      UUID clienteId,
      OrigemDaConta origem,
      UUID vendaId,
      LocalDate vencimentoDe,
      LocalDate vencimentoAte) {
    ListarContas.conferirIntervalo(vencimentoDe, vencimentoAte);
    Map<SituacaoDaConta, TotalDaSituacao> resumo = new EnumMap<>(SituacaoDaConta.class);
    for (SituacaoDaConta situacao : SituacaoDaConta.values()) {
      resumo.put(situacao, new TotalDaSituacao(0, BigDecimal.ZERO));
    }
    BuscaDeContas.Termo termo = busca.de(q);
    contasDaEmpresa
        .empresaParaLeitura()
        .ifPresent(empresaId -> {
          LocalDate de = vencimentoDe != null ? vencimentoDe : ListarContas.SEM_LIMITE_INFERIOR;
          LocalDate ate = vencimentoAte != null ? vencimentoAte : ListarContas.SEM_LIMITE_SUPERIOR;
          List<TotalPorStatus> porStatus =
              contas.totaisPorStatus(
                  empresaId,
                  clienteId,
                  origem,
                  vendaId,
                  de,
                  ate,
                  termo.comBusca(),
                  termo.padrao(),
                  termo.clienteIds());
          Total vencidas =
              contas.totalDasVencidas(
                  empresaId,
                  contasDaEmpresa.hoje(),
                  clienteId,
                  origem,
                  vendaId,
                  de,
                  ate,
                  termo.comBusca(),
                  termo.padrao(),
                  termo.clienteIds());
          preencher(resumo, porStatus, vencidas);
        });
    return resumo;
  }

  private static void preencher(
      Map<SituacaoDaConta, TotalDaSituacao> resumo,
      List<TotalPorStatus> porStatus,
      Total vencidas) {
    long quantidadeVencida = vencidas.quantidade();
    BigDecimal totalVencido = vencidas.total() == null ? BigDecimal.ZERO : vencidas.total();
    for (TotalPorStatus linha : porStatus) {
      if (linha.status() == StatusDaConta.ABERTA) {
        resumo.put(
            SituacaoDaConta.ABERTA,
            new TotalDaSituacao(
                linha.quantidade() - quantidadeVencida, linha.total().subtract(totalVencido)));
      } else {
        resumo.put(
            SituacaoDaConta.valueOf(linha.status().name()),
            new TotalDaSituacao(linha.quantidade(), linha.total()));
      }
    }
    resumo.put(SituacaoDaConta.VENCIDA, new TotalDaSituacao(quantidadeVencida, totalVencido));
  }
}
