package br.com.meunegocio360.core.caixa.application;

import br.com.meunegocio360.core.caixa.domain.MovimentoCaixa;
import br.com.meunegocio360.core.caixa.domain.MovimentoCaixaRepository;
import br.com.meunegocio360.core.shared.persistence.RestricaoDoBanco;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Caso de uso interno do caixa (RF-BE-008): registra os movimentos gerados pela baixa e pelo
 * estorno de contas a receber. Só participa da transação do chamador ({@code MANDATORY}): nunca há
 * baixa sem movimento nem movimento sem baixa. A API pública do caixa é do RF-BE-010.
 */
@Service
public class RegistrarMovimentoCaixa {

  private static final int TAMANHO_DA_DESCRICAO = 200;
  private static final String PREFIXO_DO_ESTORNO = "Estorno: ";

  private final MovimentoCaixaRepository movimentos;

  RegistrarMovimentoCaixa(MovimentoCaixaRepository movimentos) {
    this.movimentos = movimentos;
  }

  /** Entrada de caixa da baixa de uma conta; devolve o id do movimento. */
  @Transactional(propagation = Propagation.MANDATORY)
  public UUID entradaDaBaixa(
      UUID empresaId,
      BigDecimal valor,
      LocalDate dataPagamento,
      String descricao,
      UUID contaReceberId,
      int sequenciaBaixa,
      UUID usuarioId,
      Instant agora) {
    MovimentoCaixa entrada =
        MovimentoCaixa.entradaDaBaixa(
            empresaId,
            valor,
            dataPagamento,
            descricao,
            contaReceberId,
            sequenciaBaixa,
            usuarioId,
            agora);
    return gravar(entrada).getId();
  }

  /**
   * Cria a saída que estorna a entrada da baixa indicada, sem alterar a entrada original; devolve o
   * id do novo movimento.
   */
  @Transactional(propagation = Propagation.MANDATORY)
  public UUID estornarBaixa(
      UUID empresaId,
      UUID contaReceberId,
      int sequenciaBaixa,
      LocalDate hoje,
      String descricaoDaConta,
      UUID usuarioId,
      Instant agora) {
    MovimentoCaixa original =
        movimentos
            .findByEmpresaIdAndContaReceberIdAndSequenciaBaixa(
                empresaId, contaReceberId, sequenciaBaixa)
            .orElseThrow(() ->
                new IllegalStateException(
                    "Conta " + contaReceberId + " paga sem movimento de caixa da baixa"));
    String descricao = PREFIXO_DO_ESTORNO + descricaoDaConta;
    if (descricao.length() > TAMANHO_DA_DESCRICAO) {
      descricao = descricao.substring(0, TAMANHO_DA_DESCRICAO);
    }
    return gravar(original.estorno(hoje, descricao, usuarioId, agora)).getId();
  }

  private MovimentoCaixa gravar(MovimentoCaixa movimento) {
    try {
      return movimentos.saveAndFlush(movimento);
    } catch (DataIntegrityViolationException erro) {
      if (RestricaoDoBanco.foiViolada(erro, "uk_movimento_caixa")) {
        throw new MovimentoDeCaixaDuplicadoException();
      }
      throw erro;
    }
  }
}
