package br.com.meunegocio360.core.contasreceber.api;

import br.com.meunegocio360.core.contasreceber.application.BaixarConta;
import br.com.meunegocio360.core.contasreceber.application.CancelarConta;
import br.com.meunegocio360.core.contasreceber.application.ConsultarConta;
import br.com.meunegocio360.core.contasreceber.application.EditarConta;
import br.com.meunegocio360.core.contasreceber.application.EstornarBaixa;
import br.com.meunegocio360.core.contasreceber.application.LancarConta;
import br.com.meunegocio360.core.contasreceber.application.ListarContas;
import br.com.meunegocio360.core.contasreceber.application.ResumirContas;
import br.com.meunegocio360.core.contasreceber.domain.FiltroDeSituacao;
import br.com.meunegocio360.core.contasreceber.domain.OrigemDaConta;
import br.com.meunegocio360.core.shared.config.OpenApiConfig;
import br.com.meunegocio360.core.shared.web.PaginaResponse;
import br.com.meunegocio360.core.shared.web.Paginacao;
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
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Contas a receber da empresa ativa (RF-BE-008). Matriz de autorização (RNF-BE-47): ADMIN e
 * OPERADOR_FINANCEIRO em todas as operações; OPERADOR_COMERCIAL recebe 403.
 */
@RestController
@RequestMapping("/api/v1/contas-receber")
@PreAuthorize("hasAnyRole('ADMIN', 'OPERADOR_FINANCEIRO')")
@Tag(
    name = "Contas a receber",
    description = "Lançamento, baixa com movimento de caixa, estorno, cancelamento e resumo")
@SecurityRequirement(name = OpenApiConfig.BEARER)
@ApiResponse(
    responseCode = "401",
    description = "Token de acesso ausente, inválido ou expirado",
    content = @Content(mediaType = ContaReceberController.PROBLEM_JSON))
@ApiResponse(
    responseCode = "403",
    description = "Perfil sem permissão (OPERADOR_COMERCIAL)",
    content =
        @Content(
            mediaType = ContaReceberController.PROBLEM_JSON,
            examples = @ExampleObject(value = ExemplosDeErro.ACESSO_NEGADO)))
public class ContaReceberController {

  static final String PROBLEM_JSON = "application/problem+json";

  /** RNF-BE-16: o {@code sort} só aceita estes campos. */
  private static final Map<String, String> ORDENACOES =
      Map.of("vencimento", "vencimento", "valor", "valor", "criadoEm", "criadoEm");

  private final ListarContas listarContas;
  private final ResumirContas resumirContas;
  private final ConsultarConta consultarConta;
  private final LancarConta lancarConta;
  private final EditarConta editarConta;
  private final BaixarConta baixarConta;
  private final EstornarBaixa estornarBaixa;
  private final CancelarConta cancelarConta;

  public ContaReceberController(
      ListarContas listarContas,
      ResumirContas resumirContas,
      ConsultarConta consultarConta,
      LancarConta lancarConta,
      EditarConta editarConta,
      BaixarConta baixarConta,
      EstornarBaixa estornarBaixa,
      CancelarConta cancelarConta) {
    this.listarContas = listarContas;
    this.resumirContas = resumirContas;
    this.consultarConta = consultarConta;
    this.lancarConta = lancarConta;
    this.editarConta = editarConta;
    this.baixarConta = baixarConta;
    this.estornarBaixa = estornarBaixa;
    this.cancelarConta = cancelarConta;
  }

  @GetMapping
  @Operation(
      summary = "Lista e busca contas a receber",
      description =
          "Filtros combinados por E. `q` procura na descrição ou no nome do cliente (contém, sem"
              + " distinguir maiúsculas e acentos). `status` usa a situação efetiva: VENCIDA é a"
              + " conta aberta com vencimento anterior a hoje no fuso da empresa. Padrão:"
              + " EM_ABERTO (abertas + vencidas), por vencimento crescente.")
  @ApiResponse(responseCode = "200", description = "Página de contas")
  @ApiResponse(
      responseCode = "400",
      description = "Parâmetro inválido (page, size, sort, status, intervalo de vencimento)",
      content = @Content(mediaType = PROBLEM_JSON))
  public PaginaResponse<ContaReceberResponse> listar(
      @Parameter(description = "Descrição ou nome do cliente", example = "maria")
          @RequestParam(required = false)
          @Size(max = 150, message = "deve ter no máximo 150 caracteres")
          String q,
      @Parameter(description = "ABERTA, VENCIDA, PAGA, CANCELADA, EM_ABERTO ou TODAS")
          @RequestParam(defaultValue = "EM_ABERTO")
          FiltroDeSituacao status,
      @Parameter(description = "Somente contas deste cliente") @RequestParam(required = false)
          UUID clienteId,
      @Parameter(description = "MANUAL ou VENDA") @RequestParam(required = false)
          OrigemDaConta origem,
      @Parameter(description = "Somente contas desta venda") @RequestParam(required = false)
          UUID vendaId,
      @Parameter(description = "Vencimento a partir de (inclusivo), AAAA-MM-DD")
          @RequestParam(required = false)
          @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
          LocalDate vencimentoDe,
      @Parameter(description = "Vencimento até (inclusivo), AAAA-MM-DD")
          @RequestParam(required = false)
          @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
          LocalDate vencimentoAte,
      @Parameter(description = "Página, a partir de 0") @RequestParam(defaultValue = "0") int page,
      @Parameter(description = "Itens por página, de 1 a 100") @RequestParam(defaultValue = "20")
          int size,
      @Parameter(description = "vencimento, valor ou criadoEm, com ,asc ou ,desc")
          @RequestParam(defaultValue = "vencimento,asc")
          String sort) {
    return PaginaResponse.de(
        listarContas.executar(
            q,
            status,
            clienteId,
            origem,
            vendaId,
            vencimentoDe,
            vencimentoAte,
            Paginacao.de(page, size, sort, ORDENACOES)),
        ContaReceberResponse::de);
  }

  @GetMapping("/resumo")
  @Operation(
      summary = "Resume as contas por situação",
      description =
          "Quantidade e total de ABERTA, VENCIDA, PAGA e CANCELADA do conjunto filtrado por `q`,"
              + " `clienteId`, `origem`, `vendaId` e vencimento. IGNORA o filtro de status.")
  @ApiResponse(responseCode = "200", description = "Totais por situação efetiva")
  @ApiResponse(
      responseCode = "400",
      description = "Parâmetro inválido",
      content = @Content(mediaType = PROBLEM_JSON))
  public Map<String, ResumoDasContasResponse.TotalResponse> resumir(
      @Parameter(description = "Descrição ou nome do cliente")
          @RequestParam(required = false)
          @Size(max = 150, message = "deve ter no máximo 150 caracteres")
          String q,
      @RequestParam(required = false) UUID clienteId,
      @RequestParam(required = false) OrigemDaConta origem,
      @RequestParam(required = false) UUID vendaId,
      @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
          LocalDate vencimentoDe,
      @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
          LocalDate vencimentoAte) {
    return ResumoDasContasResponse.de(
        resumirContas.executar(q, clienteId, origem, vendaId, vencimentoDe, vencimentoAte));
  }

  @GetMapping("/{id}")
  @Operation(
      summary = "Consulta uma conta, em qualquer situação",
      description = "Devolve o histórico de auditoria. A conta nunca é excluída.")
  @ApiResponse(responseCode = "200", description = "Conta a receber")
  @ApiResponse(
      responseCode = "404",
      description = "Conta inexistente na empresa ativa",
      content =
          @Content(
              mediaType = PROBLEM_JSON,
              examples = @ExampleObject(value = ExemplosDeErro.NAO_ENCONTRADA)))
  public ContaReceberResponse consultar(@PathVariable UUID id) {
    return ContaReceberResponse.de(consultarConta.executar(id));
  }

  @PostMapping
  @Operation(
      summary = "Lança uma conta a receber manual",
      description = "Origem MANUAL, situação ABERTA. O cliente precisa estar ativo.")
  @ApiResponse(
      responseCode = "201",
      description = "Conta lançada",
      headers = @Header(name = HttpHeaders.LOCATION, description = "/api/v1/contas-receber/{id}"))
  @ApiResponse(
      responseCode = "400",
      description = "Dados inválidos (valor ≤ 0, vencimento ausente, descrição curta)",
      content =
          @Content(
              mediaType = PROBLEM_JSON,
              examples = @ExampleObject(value = ExemplosDeErro.VALOR_INVALIDO)))
  @ApiResponse(
      responseCode = "422",
      description = "Cliente inexistente ou inativo, ou sem empresa ativa (COMPANY_NOT_ACTIVE)",
      content =
          @Content(
              mediaType = PROBLEM_JSON,
              examples = @ExampleObject(value = ExemplosDeErro.CLIENTE_INVALIDO)))
  public ResponseEntity<ContaReceberResponse> lancar(
      @Valid @RequestBody ContaReceberRequest requisicao, @AuthenticationPrincipal Jwt jwt) {
    ContaReceberResponse conta =
        ContaReceberResponse.de(
            lancarConta.executar(requisicao.paraDados(), UUID.fromString(jwt.getSubject())));
    return ResponseEntity.created(URI.create("/api/v1/contas-receber/" + conta.id())).body(conta);
  }

  @PutMapping("/{id}")
  @Operation(
      summary = "Edita uma conta aberta ou vencida",
      description =
          "Conta MANUAL: cliente, descrição, valor e vencimento. Conta de VENDA: apenas vencimento"
              + " e descrição (cliente e valor precisam coincidir com os atuais). Exige a versao.")
  @ApiResponse(responseCode = "200", description = "Conta atualizada")
  @ApiResponse(
      responseCode = "400",
      description = "Dados inválidos",
      content = @Content(mediaType = PROBLEM_JSON))
  @ApiResponse(
      responseCode = "404",
      description = "Conta inexistente",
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
      description = "Conta paga ou cancelada, alteração de valor/cliente em conta de venda",
      content =
          @Content(
              mediaType = PROBLEM_JSON,
              examples = {
                @ExampleObject(name = "Status inválido", value = ExemplosDeErro.STATUS_INVALIDO),
                @ExampleObject(name = "Conta de venda", value = ExemplosDeErro.VINCULADA_A_VENDA)
              }))
  public ContaReceberResponse editar(
      @PathVariable UUID id, @Valid @RequestBody AtualizarContaReceberRequest requisicao) {
    return ContaReceberResponse.de(
        editarConta.executar(id, requisicao.paraDados(), requisicao.versao()));
  }

  @PostMapping("/{id}/baixa")
  @Operation(
      summary = "Dá baixa (pagamento total) em uma conta",
      description =
          "Na mesma transação: conta PAGA, um movimento de caixa de ENTRADA e a auditoria. Repetir"
              + " a baixa retorna 422 e não cria movimento; baixas simultâneas resultam em um só"
              + " movimento (a segunda recebe 409).")
  @ApiResponse(responseCode = "200", description = "Conta paga")
  @ApiResponse(
      responseCode = "400",
      description = "dataPagamento futura ou ausente",
      content =
          @Content(
              mediaType = PROBLEM_JSON,
              examples = @ExampleObject(value = ExemplosDeErro.DATA_FUTURA)))
  @ApiResponse(
      responseCode = "404",
      description = "Conta inexistente",
      content = @Content(mediaType = PROBLEM_JSON))
  @ApiResponse(
      responseCode = "409",
      description = "Versão desatualizada ou movimento de caixa duplicado",
      content =
          @Content(
              mediaType = PROBLEM_JSON,
              examples = {
                @ExampleObject(name = "Versão", value = ExemplosDeErro.VERSAO),
                @ExampleObject(name = "Duplicado", value = ExemplosDeErro.MOVIMENTO_DUPLICADO)
              }))
  @ApiResponse(
      responseCode = "422",
      description = "Conta já paga ou cancelada",
      content =
          @Content(
              mediaType = PROBLEM_JSON,
              examples = @ExampleObject(value = ExemplosDeErro.STATUS_INVALIDO)))
  public ContaReceberResponse baixar(
      @PathVariable UUID id,
      @Valid @RequestBody BaixaRequest requisicao,
      @AuthenticationPrincipal Jwt jwt) {
    return ContaReceberResponse.de(
        baixarConta.executar(
            id,
            requisicao.dataPagamento(),
            requisicao.versao(),
            UUID.fromString(jwt.getSubject())));
  }

  @PostMapping("/{id}/estorno")
  @Operation(
      summary = "Estorna a baixa de uma conta paga",
      description =
          "Cria um movimento de SAIDA que estorna a entrada (o original não é alterado) e reabre a"
              + " conta (ABERTA ou VENCIDA). Uma nova baixa gera outro movimento.")
  @ApiResponse(responseCode = "200", description = "Baixa estornada")
  @ApiResponse(
      responseCode = "400",
      description = "Motivo ausente ou fora de 5 a 300 caracteres",
      content = @Content(mediaType = PROBLEM_JSON))
  @ApiResponse(
      responseCode = "404",
      description = "Conta inexistente",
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
      description = "Conta não está paga",
      content =
          @Content(
              mediaType = PROBLEM_JSON,
              examples = @ExampleObject(value = ExemplosDeErro.STATUS_INVALIDO)))
  public ContaReceberResponse estornar(
      @PathVariable UUID id,
      @Valid @RequestBody MotivoDaContaRequest requisicao,
      @AuthenticationPrincipal Jwt jwt) {
    return ContaReceberResponse.de(
        estornarBaixa.executar(
            id, requisicao.versao(), requisicao.motivo(), UUID.fromString(jwt.getSubject())));
  }

  @PostMapping("/{id}/cancelamento")
  @Operation(
      summary = "Cancela uma conta manual aberta ou vencida",
      description =
          "Não apaga nada. Conta de origem VENDA só é cancelada pelo cancelamento da venda (422).")
  @ApiResponse(responseCode = "200", description = "Conta cancelada")
  @ApiResponse(
      responseCode = "400",
      description = "Motivo ausente ou fora de 5 a 300 caracteres",
      content = @Content(mediaType = PROBLEM_JSON))
  @ApiResponse(
      responseCode = "404",
      description = "Conta inexistente",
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
      description = "Conta paga ou já cancelada, ou de origem VENDA",
      content =
          @Content(
              mediaType = PROBLEM_JSON,
              examples = {
                @ExampleObject(name = "Status inválido", value = ExemplosDeErro.STATUS_INVALIDO),
                @ExampleObject(name = "Conta de venda", value = ExemplosDeErro.VINCULADA_A_VENDA)
              }))
  public ContaReceberResponse cancelar(
      @PathVariable UUID id,
      @Valid @RequestBody MotivoDaContaRequest requisicao,
      @AuthenticationPrincipal Jwt jwt) {
    return ContaReceberResponse.de(
        cancelarConta.executar(
            id, requisicao.versao(), requisicao.motivo(), UUID.fromString(jwt.getSubject())));
  }
}
