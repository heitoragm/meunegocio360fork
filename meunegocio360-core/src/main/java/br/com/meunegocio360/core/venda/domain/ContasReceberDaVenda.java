package br.com.meunegocio360.core.venda.domain;

import java.util.List;
import java.util.UUID;

/**
 * Ponto de extensão das contas a receber da venda (RF-BE-007, RN-08 e RN-10). A feature de vendas
 * chama TODAS as implementações registradas como beans do Spring, dentro da transação da
 * confirmação ou do cancelamento; uma exceção desfaz tudo.
 *
 * <p>Nesta fase não há implementação: a confirmação funciona sem gerar contas. RF-BE-008 registra a
 * sua, sem alterar a feature {@code venda}, e passa a exigir que ao menos uma conta seja gerada.
 */
public interface ContasReceberDaVenda {

  /** Gera as contas das parcelas da venda confirmada e devolve o resumo delas. */
  List<ResumoDaConta> gerar(VendaConfirmada venda, List<ParcelaAReceber> parcelas);

  /**
   * Cancela as contas ainda em aberto ({@code ABERTA}/{@code VENCIDA}) da venda cancelada pelo
   * usuário informado.
   *
   * @throws VendaComContasPagasException se existir conta paga (nada é alterado)
   */
  void cancelarEmAberto(UUID empresaId, UUID vendaId, UUID usuarioId);

  /** Resumo das contas da venda, para a consulta. */
  List<ResumoDaConta> resumir(UUID empresaId, UUID vendaId);
}
