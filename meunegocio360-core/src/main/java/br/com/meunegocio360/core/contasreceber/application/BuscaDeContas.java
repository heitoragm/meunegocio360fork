package br.com.meunegocio360.core.contasreceber.application;

import br.com.meunegocio360.core.cliente.application.FichaDoCliente;
import br.com.meunegocio360.core.cliente.application.ListarClientes;
import br.com.meunegocio360.core.shared.persistence.TermoDeBusca;
import br.com.meunegocio360.core.shared.web.SituacaoDoFiltro;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Component;

/**
 * Traduz o parâmetro {@code q} (RN-13): a descrição "contém" o texto OU o cliente tem o nome
 * casando com ele. O nome vive na feature {@code cliente}: os ids vêm do caso de uso público {@link
 * ListarClientes} (RNF-BE-05), limitados a {@value #MAXIMO_DE_CLIENTES_NA_BUSCA} clientes por
 * termo.
 */
@Component
class BuscaDeContas {

  static final int MAXIMO_DE_CLIENTES_NA_BUSCA = 100;

  private final ListarClientes listarClientes;

  BuscaDeContas(ListarClientes listarClientes) {
    this.listarClientes = listarClientes;
  }

  /**
   * @param clientes clientes já lidos na busca, para a montagem das fichas não relê-los
   */
  record Termo(
      boolean comBusca, String padrao, List<UUID> clienteIds, Map<UUID, FichaDoCliente> clientes) {}

  Termo de(String q) {
    String padrao = TermoDeBusca.padraoContem(q);
    if (padrao == null) {
      return new Termo(false, "", List.of(), new HashMap<>());
    }
    Map<UUID, FichaDoCliente> encontrados = new HashMap<>();
    List<FichaDoCliente> clientes =
        listarClientes
            .executar(
                q.trim(),
                SituacaoDoFiltro.TODOS,
                PageRequest.of(0, MAXIMO_DE_CLIENTES_NA_BUSCA, Sort.by("nome")))
            .getContent();
    clientes.forEach(c -> encontrados.put(c.id(), c));
    return new Termo(true, padrao, clientes.stream().map(FichaDoCliente::id).toList(), encontrados);
  }
}
