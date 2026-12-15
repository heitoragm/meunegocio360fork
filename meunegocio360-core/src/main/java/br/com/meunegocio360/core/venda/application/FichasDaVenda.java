package br.com.meunegocio360.core.venda.application;

import br.com.meunegocio360.core.auth.application.ConsultarNomesDeUsuarios;
import br.com.meunegocio360.core.cliente.application.ConsultarCliente;
import br.com.meunegocio360.core.cliente.application.FichaDoCliente;
import br.com.meunegocio360.core.shared.auditoria.domain.RegistroAuditoria;
import br.com.meunegocio360.core.shared.auditoria.domain.RegistroAuditoriaRepository;
import br.com.meunegocio360.core.venda.domain.ContasReceberDaVenda;
import br.com.meunegocio360.core.venda.domain.ResumoDaConta;
import br.com.meunegocio360.core.venda.domain.Venda;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Stream;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.stereotype.Component;

/**
 * Monta as fichas de saída. Cliente e usuários vêm dos casos de uso públicos das outras features
 * (RNF-BE-05), o histórico vem da trilha de auditoria e as contas, da porta {@link
 * ContasReceberDaVenda}. Deve ser chamado dentro da transação: os itens são carregados sob demanda.
 */
@Component
class FichasDaVenda {

  private final ConsultarCliente consultarCliente;
  private final ConsultarNomesDeUsuarios consultarNomes;
  private final RegistroAuditoriaRepository auditoria;
  private final ObjectProvider<ContasReceberDaVenda> contas;

  FichasDaVenda(
      ConsultarCliente consultarCliente,
      ConsultarNomesDeUsuarios consultarNomes,
      RegistroAuditoriaRepository auditoria,
      ObjectProvider<ContasReceberDaVenda> contas) {
    this.consultarCliente = consultarCliente;
    this.consultarNomes = consultarNomes;
    this.auditoria = auditoria;
    this.contas = contas;
  }

  FichaDaVenda completa(Venda venda) {
    FichaDoCliente cliente = consultarCliente.executar(venda.getClienteId());
    List<RegistroAuditoria> registros =
        auditoria.listarDaEntidade(venda.getEmpresaId(), AuditoriaDaVenda.ENTIDADE, venda.getId());
    Map<UUID, String> nomes =
        consultarNomes.executar(
            Stream.concat(
                    registros.stream().map(RegistroAuditoria::getUsuarioId),
                    Stream.of(venda.getConfirmadaPor(), venda.getCanceladaPor()))
                .filter(Objects::nonNull)
                .toList());
    List<ResumoDaConta> resumoDasContas = new ArrayList<>();
    contas
        .orderedStream()
        .forEach(c -> resumoDasContas.addAll(c.resumir(venda.getEmpresaId(), venda.getId())));
    return new FichaDaVenda(
        venda.getId(),
        venda.getNumero(),
        venda.getStatus(),
        new FichaDaVenda.ClienteDaVenda(cliente.id(), cliente.nome(), cliente.documento()),
        venda.getDataVenda(),
        venda.getObservacao(),
        venda.getItens().stream()
            .map(i ->
                new FichaDaVenda.ItemDaFicha(
                    i.getId(),
                    i.getItemCatalogoId(),
                    i.getCodigo(),
                    i.getNome(),
                    i.getTipo(),
                    i.getUnidade(),
                    i.getQuantidade(),
                    i.getPrecoUnitario(),
                    i.getTotal()))
            .toList(),
        venda.getTotal(),
        venda.getConfirmadaEm(),
        usuario(venda.getConfirmadaPor(), nomes),
        venda.getCanceladaEm(),
        usuario(venda.getCanceladaPor(), nomes),
        venda.getMotivoCancelamento(),
        List.copyOf(resumoDasContas),
        registros.stream()
            .map(r ->
                new FichaDaVenda.EventoDoHistorico(
                    r.getAcao(), nomes.get(r.getUsuarioId()), r.getOcorridoEm(), r.getDetalhe()))
            .toList(),
        venda.getCriadoEm(),
        venda.getAtualizadoEm(),
        venda.getVersao());
  }

  /** Cada cliente é consultado uma só vez por listagem, pelo mapa {@code clientes} recebido. */
  ResumoDaVenda resumo(Venda venda, Map<UUID, FichaDoCliente> clientes) {
    FichaDoCliente cliente =
        clientes.computeIfAbsent(venda.getClienteId(), id -> consultarCliente.executar(id));
    return new ResumoDaVenda(
        venda.getId(),
        venda.getNumero(),
        venda.getStatus(),
        new ResumoDaVenda.ClienteDoResumo(cliente.id(), cliente.nome()),
        venda.getDataVenda(),
        venda.getTotal(),
        venda.getCriadoEm(),
        venda.getAtualizadoEm(),
        venda.getVersao());
  }

  private static FichaDaVenda.UsuarioDaFicha usuario(UUID id, Map<UUID, String> nomes) {
    return id == null ? null : new FichaDaVenda.UsuarioDaFicha(id, nomes.get(id));
  }
}
