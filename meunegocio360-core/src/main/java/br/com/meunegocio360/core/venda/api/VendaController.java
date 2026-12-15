package br.com.meunegocio360.core.venda.api;

import br.com.meunegocio360.core.shared.config.OpenApiConfig;
import br.com.meunegocio360.core.shared.web.PaginaResponse;
import br.com.meunegocio360.core.shared.web.Paginacao;
import br.com.meunegocio360.core.venda.application.AtualizarVenda;
import br.com.meunegocio360.core.venda.application.CancelarVenda;
import br.com.meunegocio360.core.venda.application.ConfirmarVenda;
import br.com.meunegocio360.core.venda.application.ConsultarVenda;
import br.com.meunegocio360.core.venda.application.CriarVenda;
import br.com.meunegocio360.core.venda.application.ExcluirVenda;
import br.com.meunegocio360.core.venda.application.ListarVendas;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.headers.Header;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import java.net.URI;
import java.time.LocalDate;
import java.util.Map;
import java.util.UUID;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Vendas da empresa ativa (RF-BE-007). Matriz de autorização (RNF-BE-47): ADMIN e
 * OPERADOR_COMERCIAL em todas as operações; OPERADOR_FINANCEIRO recebe 403.
 */
@RestController
@RequestMapping("/api/v1/vendas")
@PreAuthorize("hasAnyRole('ADMIN', 'OPERADOR_COMERCIAL')")
@Tag(
    name = "Vendas",
    description = "Rascunho, confirmação com parcelamento, cancelamento e consulta com histórico")
@SecurityRequirement(name = OpenApiConfig.BEARER)
@ApiResponse(
    responseCode = "401",
    description = "Token de acesso ausente, inválido ou expirado",
    content = @Content(mediaType = VendaController.PROBLEM_JSON))
@ApiResponse(
    responseCode = "403",
    description = "Perfil sem permissão (OPERADOR_FINANCEIRO)",
    content =
        @Content(
            mediaType = VendaController.PROBLEM_JSON,
            examples = @ExampleObject(value = ExemplosDeErro.ACESSO_NEGADO)))
public class VendaController {

  static final String PROBLEM_JSON = "application/problem+json";
  private static final String EMPRESA_NAO_ATIVA = "#/components/responses/EmpresaNaoAtiva";

  /** RNF-BE-16: o {@code sort} só aceita estes campos. */
  private static final Map<String, String> ORDENACOES =
      Map.of(
          "dataVenda", "dataVenda",
          "numero", "numero",
          "total", "total",
          "criadoEm", "criadoEm");

  private final ListarVendas listarVendas;
  private final ConsultarVenda consultarVenda;
  private final CriarVenda criarVenda;
  private final AtualizarVenda atualizarVenda;
  private final ExcluirVenda excluirVenda;
  private final ConfirmarVenda confirmarVenda;
  private final CancelarVenda cancelarVenda;

  public VendaController(
      ListarVendas listarVendas,
      ConsultarVenda consultarVenda,
      CriarVenda criarVenda,
      AtualizarVenda atualizarVenda,
      ExcluirVenda excluirVenda,
      ConfirmarVenda confirmarVenda,
      CancelarVenda cancelarVenda) {
    this.listarVendas = listarVendas;
    this.consultarVenda = consultarVenda;
    this.criarVenda = criarVenda;
    this.atualizarVenda = atualizarVenda;
    this.excluirVenda = excluirVenda;
    this.confirmarVenda = confirmarVenda;
    this.cancelarVenda = cancelarVenda;
  }

  @GetMapping
  @Operation(
      summary = "Lista e busca vendas",
      description =
          "Filtros combinados por E. `q` procura pelo número (igual, quando só tem dígitos) ou pelo"
              + " nome do cliente (contém, sem distinguir maiúsculas e acentos). Vendas"
              + " canceladas e rascunhos aparecem na listagem; só as confirmadas compõem o"
              + " faturamento.")
  @ApiResponse(responseCode = "200", description = "Página de vendas")
  @ApiResponse(
      responseCode = "400",
      description = "Parâmetro inválido (page, size, sort, status, de maior que ate)",
      content = @Content(mediaType = PROBLEM_JSON))
  public PaginaResponse<ResumoDaVendaResponse> listar(
      @Parameter(description = "Número da venda ou nome do cliente", example = "maria")
          @RequestParam(required = false)
          @Size(max = 150, message = "deve ter no máximo 150 caracteres")
          String q,
      @Parameter(description = "RASCUNHO, CONFIRMADA, CANCELADA ou TODAS")
          @RequestParam(defaultValue = "TODAS")
          StatusDoFiltroDeVendas status,
      @Parameter(description = "Somente vendas deste cliente") @RequestParam(required = false)
          UUID clienteId,
      @Parameter(description = "Data da venda a partir de (inclusivo), AAAA-MM-DD")
          @RequestParam(required = false)
          @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
          LocalDate de,
      @Parameter(description = "Data da venda até (inclusivo), AAAA-MM-DD")
          @RequestParam(required = false)
          @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
          LocalDate ate,
      @Parameter(description = "Página, a partir de 0") @RequestParam(defaultValue = "0") int page,
      @Parameter(description = "Itens por página, de 1 a 100") @RequestParam(defaultValue = "20")
          int size,
      @Parameter(description = "dataVenda, numero, total ou criadoEm, com ,asc ou ,desc")
          @RequestParam(defaultValue = "dataVenda,desc")
          String sort) {
    return PaginaResponse.de(
        listarVendas.executar(
            q, status.status(), clienteId, de, ate, Paginacao.de(page, size, sort, ORDENACOES)),
        ResumoDaVendaResponse::de);
  }

  @GetMapping("/{id}")
  @Operation(
      summary = "Consulta uma venda, em qualquer status",
      description = "Devolve itens, resumo das contas a receber e o histórico de auditoria.")
  @ApiResponse(responseCode = "200", description = "Venda")
  @ApiResponse(
      responseCode = "404",
      description = "Venda inexistente na empresa ativa",
      content =
          @Content(
              mediaType = PROBLEM_JSON,
              examples = @ExampleObject(value = ExemplosDeErro.NAO_ENCONTRADA)))
  public VendaResponse consultar(@PathVariable UUID id) {
    return VendaResponse.de(consultarVenda.executar(id));
  }

  @PostMapping
  @Operation(
      summary = "Cria um rascunho de venda",
      description =
          "O total é calculado no servidor. O preço do item, se omitido, é o do catálogo, e fica"
              + " gravado na venda. O rascunho pode ter 0 itens e não recebe número.")
  @ApiResponse(
      responseCode = "201",
      description = "Rascunho criado",
      headers = @Header(name = HttpHeaders.LOCATION, description = "/api/v1/vendas/{id}"))
  @ApiResponse(
      responseCode = "400",
      description = "Dados inválidos",
      content =
          @Content(
              mediaType = PROBLEM_JSON,
              examples = @ExampleObject(value = ExemplosDeErro.QUANTIDADE_INVALIDA)))
  @ApiResponse(
      responseCode = "422",
      description =
          "Cliente ou item inválido, total acima do limite ou sem empresa ativa (COMPANY_NOT_ACTIVE)",
      content =
          @Content(
              mediaType = PROBLEM_JSON,
              examples = {
                @ExampleObject(name = "Cliente inválido", value = ExemplosDeErro.CLIENTE_INVALIDO),
                @ExampleObject(name = "Item inválido", value = ExemplosDeErro.ITEM_INVALIDO),
                @ExampleObject(
                    name = "Total acima do limite",
                    value = ExemplosDeErro.TOTAL_ACIMA_DO_LIMITE)
              }))
  public ResponseEntity<VendaResponse> criar(@Valid @RequestBody VendaRequest requisicao) {
    VendaResponse venda = VendaResponse.de(criarVenda.executar(requisicao.paraDados()));
    return ResponseEntity.created(URI.create("/api/v1/vendas/" + venda.id())).body(venda);
  }

  @PutMapping("/{id}")
  @Operation(
      summary = "Edita um rascunho",
      description = "Substitui todos os itens e exige a versao lida. Só vale para rascunho.")
  @ApiResponse(responseCode = "200", description = "Rascunho atualizado")
  @ApiResponse(
      responseCode = "400",
      description = "Dados inválidos",
      content = @Content(mediaType = PROBLEM_JSON))
  @ApiResponse(
      responseCode = "404",
      description = "Venda inexistente",
      content = @Content(mediaType = PROBLEM_JSON))
  @ApiResponse(
      responseCode = "409",
      description = "Versão desatualizada",
      content =
          @Content(
              mediaType = PROBLEM_JSON,
              examples = @ExampleObject(value = ExemplosDeErro.VERSAO)))
  @ApiResponse(
      responseCode = "422",
      description = "Venda não é rascunho (SALE_INVALID_STATUS), cliente ou item inválido",
      content =
          @Content(
              mediaType = PROBLEM_JSON,
              examples = @ExampleObject(value = ExemplosDeErro.STATUS_INVALIDO)))
  public VendaResponse atualizar(
      @PathVariable UUID id, @Valid @RequestBody AtualizarVendaRequest requisicao) {
    return VendaResponse.de(
        atualizarVenda.executar(id, requisicao.paraDados(), requisicao.versao()));
  }

  @DeleteMapping("/{id}")
  @Operation(
      summary = "Exclui um rascunho",
      description = "Só rascunho pode ser excluído; vendas confirmadas ou canceladas, nunca.")
  @ApiResponse(responseCode = "204", description = "Rascunho excluído")
  @ApiResponse(
      responseCode = "404",
      description = "Venda inexistente",
      content = @Content(mediaType = PROBLEM_JSON))
  @ApiResponse(
      responseCode = "422",
      description = "Venda não é rascunho (SALE_INVALID_STATUS)",
      content =
          @Content(
              mediaType = PROBLEM_JSON,
              examples = @ExampleObject(value = ExemplosDeErro.STATUS_INVALIDO)))
  public ResponseEntity<Void> excluir(@PathVariable UUID id) {
    excluirVenda.executar(id);
    return ResponseEntity.noContent().build();
  }

  @PostMapping("/{id}/confirmacao")
  @Operation(
      summary = "Confirma a venda",
      description =
          "Atribui o número sequencial da empresa, audita e gera as contas a receber conforme"
              + " `parcelas` e `primeiroVencimento`, tudo em uma única transação.")
  @ApiResponse(responseCode = "200", description = "Venda confirmada")
  @ApiResponse(
      responseCode = "400",
      description = "Parcelas fora de 1 a 12 ou vencimento anterior à data da venda",
      content = @Content(mediaType = PROBLEM_JSON))
  @ApiResponse(
      responseCode = "404",
      description = "Venda inexistente",
      content = @Content(mediaType = PROBLEM_JSON))
  @ApiResponse(
      responseCode = "409",
      description = "Versão desatualizada (inclui confirmações concorrentes)",
      content =
          @Content(
              mediaType = PROBLEM_JSON,
              examples = @ExampleObject(value = ExemplosDeErro.VERSAO)))
  @ApiResponse(
      responseCode = "422",
      description =
          "Status inválido, venda sem itens, total zero, cliente ou item inativo, sem empresa ativa",
      content =
          @Content(
              mediaType = PROBLEM_JSON,
              examples = {
                @ExampleObject(name = "Sem itens", value = ExemplosDeErro.SEM_ITENS),
                @ExampleObject(name = "Total zero", value = ExemplosDeErro.TOTAL_ZERO),
                @ExampleObject(name = "Status inválido", value = ExemplosDeErro.STATUS_INVALIDO)
              }))
  public VendaResponse confirmar(
      @PathVariable UUID id,
      @Valid @RequestBody ConfirmarVendaRequest requisicao,
      @AuthenticationPrincipal Jwt jwt) {
    return VendaResponse.de(
        confirmarVenda.executar(
            id,
            requisicao.versao(),
            requisicao.parcelas(),
            requisicao.primeiroVencimento(),
            UUID.fromString(jwt.getSubject())));
  }

  @PostMapping("/{id}/cancelamento")
  @Operation(
      summary = "Cancela uma venda confirmada",
      description =
          "Não apaga nada: preserva a venda, os itens e o histórico. Cancela as contas a receber em"
              + " aberto; com conta paga, o cancelamento é negado.")
  @ApiResponse(responseCode = "200", description = "Venda cancelada")
  @ApiResponse(
      responseCode = "400",
      description = "Motivo ausente ou fora de 5 a 300 caracteres",
      content = @Content(mediaType = PROBLEM_JSON))
  @ApiResponse(
      responseCode = "404",
      description = "Venda inexistente",
      content = @Content(mediaType = PROBLEM_JSON))
  @ApiResponse(
      responseCode = "409",
      description = "Versão desatualizada",
      content =
          @Content(
              mediaType = PROBLEM_JSON,
              examples = @ExampleObject(value = ExemplosDeErro.VERSAO)))
  @ApiResponse(
      responseCode = "422",
      description = "Venda não confirmada ou com conta a receber paga",
      content =
          @Content(
              mediaType = PROBLEM_JSON,
              examples = {
                @ExampleObject(name = "Status inválido", value = ExemplosDeErro.STATUS_INVALIDO),
                @ExampleObject(name = "Conta paga", value = ExemplosDeErro.CONTAS_PAGAS)
              }))
  public VendaResponse cancelar(
      @PathVariable UUID id,
      @Valid @RequestBody CancelarVendaRequest requisicao,
      @AuthenticationPrincipal Jwt jwt) {
    return VendaResponse.de(
        cancelarVenda.executar(
            id, requisicao.versao(), requisicao.motivo(), UUID.fromString(jwt.getSubject())));
  }
}
