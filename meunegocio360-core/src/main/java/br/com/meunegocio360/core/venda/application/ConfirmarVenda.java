package br.com.meunegocio360.core.venda.application;

import br.com.meunegocio360.core.shared.numeracao.domain.ContadorDeNumeracao;
import br.com.meunegocio360.core.shared.web.ParametroInvalidoException;
import br.com.meunegocio360.core.shared.web.VersaoDesatualizadaException;
import br.com.meunegocio360.core.venda.domain.ContasReceberDaVenda;
import br.com.meunegocio360.core.venda.domain.ItemVenda;
import br.com.meunegocio360.core.venda.domain.ParcelaAReceber;
import br.com.meunegocio360.core.venda.domain.PlanoDeParcelas;
import br.com.meunegocio360.core.venda.domain.StatusVenda;
import br.com.meunegocio360.core.venda.domain.Venda;
import br.com.meunegocio360.core.venda.domain.VendaConfirmada;
import br.com.meunegocio360.core.venda.domain.VendaRepository;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * POST /vendas/{id}/confirmacao (RN-07, RN-08, RN-09, RN-12). Tudo em UMA transação: número,
 * confirmação, auditoria e geração das contas. Se qualquer etapa falhar, nada é gravado e o número
 * reservado volta a ficar disponível.
 */
@Service
public class ConfirmarVenda {

  static final String TIPO_DE_NUMERACAO = "VENDA";
  private static final Logger log = LoggerFactory.getLogger(ConfirmarVenda.class);

  private final VendaRepository vendas;
  private final VendasDaEmpresa vendasDaEmpresa;
  private final MontadorDeItensDaVenda montador;
  private final ContadorDeNumeracao contador;
  private final AuditoriaDaVenda auditoria;
  private final ObjectProvider<ContasReceberDaVenda> contas;
  private final FichasDaVenda fichas;
  private final Clock clock;

  ConfirmarVenda(
      VendaRepository vendas,
      VendasDaEmpresa vendasDaEmpresa,
      MontadorDeItensDaVenda montador,
      ContadorDeNumeracao contador,
      AuditoriaDaVenda auditoria,
      ObjectProvider<ContasReceberDaVenda> contas,
      FichasDaVenda fichas,
      Clock clock) {
    this.vendas = vendas;
    this.vendasDaEmpresa = vendasDaEmpresa;
    this.montador = montador;
    this.contador = contador;
    this.auditoria = auditoria;
    this.contas = contas;
    this.fichas = fichas;
    this.clock = clock;
  }

  /**
   * @param parcelas 1 a 12; {@code null} equivale a 1
   * @param primeiroVencimento {@code null} equivale à data da venda; não pode ser anterior a ela
   */
  @Transactional
  public FichaDaVenda executar(
      UUID id, long versao, Integer parcelas, LocalDate primeiroVencimento, UUID usuarioId) {
    Venda venda = vendasDaEmpresa.paraEscrita(id);
    if (!venda.estaEm(StatusVenda.RASCUNHO)) {
      throw new VendaComStatusInvalidoException();
    }
    if (!venda.estaNaVersao(versao)) {
      throw new VersaoDesatualizadaException();
    }
    int totalDeParcelas = parcelas == null ? 1 : parcelas;
    LocalDate vencimento = primeiroVencimento == null ? venda.getDataVenda() : primeiroVencimento;
    validarParcelamento(venda, totalDeParcelas, vencimento);
    if (venda.getItens().isEmpty()) {
      throw new VendaSemItensException();
    }
    if (venda.getTotal().signum() <= 0) {
      throw new VendaComTotalZeradoException();
    }
    montador.revalidar(
        venda.getClienteId(), venda.getItens().stream().map(ItemVenda::getItemCatalogoId).toList());

    Instant agora = clock.instant();
    venda.confirmar(contador.proximo(venda.getEmpresaId(), TIPO_DE_NUMERACAO), usuarioId, agora);
    vendas.saveAndFlush(venda);
    auditoria.registrar(venda, AuditoriaDaVenda.CONFIRMADA, usuarioId, null, agora);
    gerarContas(venda, totalDeParcelas, vencimento, usuarioId);
    log.info("Venda confirmada vendaId={} numero={}", venda.getId(), venda.getNumero());
    return fichas.completa(venda);
  }

  private void validarParcelamento(Venda venda, int parcelas, LocalDate primeiroVencimento) {
    if (parcelas < 1 || parcelas > PlanoDeParcelas.MAXIMO_DE_PARCELAS) {
      throw new ParametroInvalidoException("parcelas", "deve estar entre 1 e 12");
    }
    if (primeiroVencimento.isBefore(venda.getDataVenda())) {
      throw new ParametroInvalidoException(
          "primeiroVencimento", "não pode ser anterior à data da venda");
    }
  }

  private void gerarContas(
      Venda venda, int parcelas, LocalDate primeiroVencimento, UUID usuarioId) {
    BigDecimal total = venda.getTotal();
    List<ParcelaAReceber> plano = PlanoDeParcelas.dividir(total, parcelas, primeiroVencimento);
    VendaConfirmada confirmada =
        new VendaConfirmada(
            venda.getEmpresaId(),
            venda.getId(),
            venda.getClienteId(),
            venda.getNumero(),
            venda.getDataVenda(),
            total,
            usuarioId);
    contas.orderedStream().forEach(c -> c.gerar(confirmada, plano));
  }
}
