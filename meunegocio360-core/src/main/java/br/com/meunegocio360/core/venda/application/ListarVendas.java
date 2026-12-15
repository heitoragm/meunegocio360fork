package br.com.meunegocio360.core.venda.application;

import br.com.meunegocio360.core.cliente.application.FichaDoCliente;
import br.com.meunegocio360.core.cliente.application.ListarClientes;
import br.com.meunegocio360.core.shared.web.ParametroInvalidoException;
import br.com.meunegocio360.core.shared.web.SituacaoDoFiltro;
import br.com.meunegocio360.core.venda.domain.StatusVenda;
import br.com.meunegocio360.core.venda.domain.VendaRepository;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * GET /vendas (RN-11, RN-14): filtros combinados por E, todos no banco. A busca {@code q} é o
 * {@code numero} (quando só tem dígitos) ou o nome do cliente (contém, sem distinguir maiúsculas e
 * acentos). O nome vive na feature {@code cliente}: os ids vêm do caso de uso público {@link
 * ListarClientes} (RNF-BE-05), limitados a {@value #MAXIMO_DE_CLIENTES_NA_BUSCA} clientes por
 * termo.
 */
@Service
public class ListarVendas {

  static final int MAXIMO_DE_CLIENTES_NA_BUSCA = 100;
  private static final LocalDate SEM_LIMITE_INFERIOR = LocalDate.of(1900, 1, 1);
  private static final LocalDate SEM_LIMITE_SUPERIOR = LocalDate.of(9999, 12, 31);
  private static final int MAXIMO_DE_DIGITOS_DO_NUMERO = 9;

  private final VendaRepository vendas;
  private final VendasDaEmpresa vendasDaEmpresa;
  private final ListarClientes listarClientes;
  private final FichasDaVenda fichas;

  ListarVendas(
      VendaRepository vendas,
      VendasDaEmpresa vendasDaEmpresa,
      ListarClientes listarClientes,
      FichasDaVenda fichas) {
    this.vendas = vendas;
    this.vendasDaEmpresa = vendasDaEmpresa;
    this.listarClientes = listarClientes;
    this.fichas = fichas;
  }

  /**
   * @param status {@code null} para todos os status
   * @param de início inclusivo de {@code dataVenda}, ou {@code null}
   * @param ate fim inclusivo de {@code dataVenda}, ou {@code null}
   */
  @Transactional(readOnly = true)
  public Page<ResumoDaVenda> executar(
      String q, StatusVenda status, UUID clienteId, LocalDate de, LocalDate ate, Pageable pagina) {
    if (de != null && ate != null && de.isAfter(ate)) {
      throw new ParametroInvalidoException("de", "não pode ser posterior a ate");
    }
    Map<UUID, FichaDoCliente> clientes = new HashMap<>();
    String termo = q == null ? "" : q.trim();
    boolean comBusca = !termo.isEmpty();
    boolean soDigitos = termo.matches("\\d+");
    Integer numero =
        soDigitos && termo.length() <= MAXIMO_DE_DIGITOS_DO_NUMERO ? Integer.valueOf(termo) : null;
    List<UUID> clienteIds = comBusca && !soDigitos ? clientesPeloNome(termo, clientes) : List.of();
    return vendasDaEmpresa
        .empresaParaLeitura()
        .map(empresaId ->
            vendas
                .buscar(
                    empresaId,
                    status,
                    clienteId,
                    de != null ? de : SEM_LIMITE_INFERIOR,
                    ate != null ? ate : SEM_LIMITE_SUPERIOR,
                    comBusca,
                    numero,
                    clienteIds,
                    pagina)
                .map(venda -> fichas.resumo(venda, clientes)))
        .orElseGet(() -> Page.empty(pagina));
  }

  private List<UUID> clientesPeloNome(String termo, Map<UUID, FichaDoCliente> encontrados) {
    List<FichaDoCliente> clientes =
        listarClientes
            .executar(
                termo,
                SituacaoDoFiltro.TODOS,
                PageRequest.of(0, MAXIMO_DE_CLIENTES_NA_BUSCA, Sort.by("nome")))
            .getContent()
            .stream()
            .toList();
    clientes.forEach(c -> encontrados.put(c.id(), c));
    return clientes.stream().map(FichaDoCliente::id).toList();
  }
}
