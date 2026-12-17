package br.com.meunegocio360.core.contasreceber.application;

import br.com.meunegocio360.core.auth.application.ConsultarNomesDeUsuarios;
import br.com.meunegocio360.core.caixa.application.ConsultarMovimentoDaBaixa;
import br.com.meunegocio360.core.cliente.application.ConsultarCliente;
import br.com.meunegocio360.core.cliente.application.FichaDoCliente;
import br.com.meunegocio360.core.contasreceber.domain.ContaReceber;
import br.com.meunegocio360.core.contasreceber.domain.OrigemDaConta;
import br.com.meunegocio360.core.contasreceber.domain.StatusDaConta;
import br.com.meunegocio360.core.shared.auditoria.domain.RegistroAuditoria;
import br.com.meunegocio360.core.shared.auditoria.domain.RegistroAuditoriaRepository;
import br.com.meunegocio360.core.venda.application.ConsultarVenda;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Stream;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Component;

/**
 * Monta as fichas de saída. Cliente, venda, usuários e movimento de caixa vêm dos casos de uso
 * públicos das outras features (RNF-BE-05); o histórico vem da trilha de auditoria. Deve ser
 * chamado dentro da transação.
 */
@Component
class FichasDaConta {

  private static final String SISTEMA = "Sistema";

  private final ConsultarCliente consultarCliente;
  private final ConsultarVenda consultarVenda;
  private final ConsultarNomesDeUsuarios consultarNomes;
  private final ConsultarMovimentoDaBaixa consultarMovimento;
  private final RegistroAuditoriaRepository auditoria;

  FichasDaConta(
      ConsultarCliente consultarCliente,
      ConsultarVenda consultarVenda,
      ConsultarNomesDeUsuarios consultarNomes,
      ConsultarMovimentoDaBaixa consultarMovimento,
      RegistroAuditoriaRepository auditoria) {
    this.consultarCliente = consultarCliente;
    this.consultarVenda = consultarVenda;
    this.consultarNomes = consultarNomes;
    this.consultarMovimento = consultarMovimento;
    this.auditoria = auditoria;
  }

  /** Ficha com o histórico de auditoria. */
  FichaDaConta completa(ContaReceber conta, LocalDate hoje) {
    List<RegistroAuditoria> registros =
        auditoria.listarDaEntidade(conta.getEmpresaId(), AuditoriaDaConta.ENTIDADE, conta.getId());
    Map<UUID, String> nomes =
        consultarNomes.executar(
            Stream.concat(
                    registros.stream().map(RegistroAuditoria::getUsuarioId),
                    Stream.of(conta.getCanceladaPor()))
                .filter(Objects::nonNull)
                .toList());
    List<FichaDaConta.EventoDoHistorico> historico =
        registros.stream()
            .map(r ->
                new FichaDaConta.EventoDoHistorico(
                    r.getAcao(), quem(conta, r, nomes), r.getOcorridoEm(), r.getDetalhe()))
            .toList();
    return montar(conta, hoje, new HashMap<>(), new HashMap<>(), nomes, historico);
  }

  /** Linhas da listagem: cada cliente e cada venda são consultados uma só vez por página. */
  Page<FichaDaConta> resumos(
      Page<ContaReceber> contas, LocalDate hoje, Map<UUID, FichaDoCliente> clientes) {
    Map<UUID, String> nomes =
        consultarNomes.executar(
            contas.getContent().stream()
                .map(ContaReceber::getCanceladaPor)
                .filter(Objects::nonNull)
                .toList());
    Map<UUID, Integer> vendas = new HashMap<>();
    return contas.map(c -> montar(c, hoje, clientes, vendas, nomes, null));
  }

  private FichaDaConta montar(
      ContaReceber conta,
      LocalDate hoje,
      Map<UUID, FichaDoCliente> clientes,
      Map<UUID, Integer> numerosDeVenda,
      Map<UUID, String> nomes,
      List<FichaDaConta.EventoDoHistorico> historico) {
    FichaDoCliente cliente =
        clientes.computeIfAbsent(conta.getClienteId(), id -> consultarCliente.executar(id));
    FichaDaConta.VendaDaConta venda = null;
    if (conta.getVendaId() != null) {
      Integer numero =
          numerosDeVenda.computeIfAbsent(
              conta.getVendaId(), id -> consultarVenda.executar(id).numero());
      venda = new FichaDaConta.VendaDaConta(conta.getVendaId(), numero);
    }
    FichaDaConta.ParcelaDaConta parcela =
        conta.getParcelaNumero() == null
            ? null
            : new FichaDaConta.ParcelaDaConta(conta.getParcelaNumero(), conta.getParcelaTotal());
    UUID movimento =
        conta.estaEm(StatusDaConta.PAGA)
            ? consultarMovimento
                .executar(conta.getEmpresaId(), conta.getId(), conta.getSequenciaBaixa())
                .orElse(null)
            : null;
    UUID canceladaPor = conta.getCanceladaPor();
    return new FichaDaConta(
        conta.getId(),
        conta.getOrigem(),
        venda,
        new FichaDaConta.ClienteDaConta(cliente.id(), cliente.nome(), cliente.documento()),
        conta.getDescricao(),
        parcela,
        conta.getValor(),
        conta.getVencimento(),
        conta.situacao(hoje),
        conta.diasEmAtraso(hoje),
        conta.getDataPagamento(),
        movimento,
        conta.getCanceladaEm(),
        canceladaPor == null
            ? null
            : new FichaDaConta.UsuarioDaFicha(canceladaPor, nomes.get(canceladaPor)),
        conta.getMotivoCancelamento(),
        historico,
        conta.getCriadoEm(),
        conta.getAtualizadoEm(),
        conta.getVersao());
  }

  /** As contas geradas pela confirmação da venda aparecem como feitas pelo "Sistema" (RN-15). */
  private static String quem(
      ContaReceber conta, RegistroAuditoria registro, Map<UUID, String> nomes) {
    if (conta.getOrigem() == OrigemDaConta.VENDA
        && AuditoriaDaConta.CRIADA.equals(registro.getAcao())) {
      return SISTEMA;
    }
    return nomes.get(registro.getUsuarioId());
  }
}
