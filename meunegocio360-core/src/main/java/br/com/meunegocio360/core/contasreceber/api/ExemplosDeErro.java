package br.com.meunegocio360.core.contasreceber.api;

/**
 * Exemplos de problem+json das contas a receber exibidos no OpenAPI (RNF-030). São constantes de
 * compilação porque são usadas dentro de anotações.
 */
final class ExemplosDeErro {

  private ExemplosDeErro() {}

  private static final String TIPO = "{\"type\":\"https://meunegocio360.com.br/problemas/";
  private static final String TRACE = ",\"traceId\":\"9f1c2e7a-0000-0000-0000-000000000000\"";
  private static final String CONTAS = "/api/v1/contas-receber";
  private static final String CONTA_POR_ID =
      "/api/v1/contas-receber/e7f8a9b0-1111-4222-8333-444455556666";

  static final String VALOR_INVALIDO =
      TIPO
          + "validacao\",\"title\":\"Dados inválidos\",\"status\":400,"
          + "\"detail\":\"Um ou mais campos são inválidos.\",\"instance\":\""
          + CONTAS
          + "\",\"code\":\"VALIDATION_ERROR\""
          + TRACE
          + ",\"errors\":[{\"field\":\"valor\",\"message\":\"deve ser um decimal maior que zero"
          + " em string, com ponto e até 2 casas (ex.: \\\"250.00\\\"), até 9999999999.99\"}]}";

  static final String DATA_FUTURA =
      TIPO
          + "validacao\",\"title\":\"Dados inválidos\",\"status\":400,"
          + "\"detail\":\"Um ou mais campos são inválidos.\",\"instance\":\""
          + CONTA_POR_ID
          + "/baixa\",\"code\":\"VALIDATION_ERROR\""
          + TRACE
          + ",\"errors\":[{\"field\":\"dataPagamento\",\"message\":\"não pode ser futura\"}]}";

  static final String NAO_ENCONTRADA =
      TIPO
          + "conta-receber-nao-encontrada\",\"title\":\"Conta a receber não encontrada\","
          + "\"status\":404,\"detail\":\"A conta a receber informada não existe.\","
          + "\"instance\":\""
          + CONTA_POR_ID
          + "\",\"code\":\"RECEIVABLE_NOT_FOUND\""
          + TRACE
          + "}";

  static final String CLIENTE_INVALIDO =
      TIPO
          + "cliente-invalido\",\"title\":\"Cliente inválido\",\"status\":422,"
          + "\"detail\":\"O cliente informado não existe ou está inativo.\",\"instance\":\""
          + CONTAS
          + "\",\"code\":\"CUSTOMER_INVALID\""
          + TRACE
          + ",\"errors\":[{\"field\":\"clienteId\",\"message\":\"deve ser um cliente ativo da"
          + " empresa\"}]}";

  static final String STATUS_INVALIDO =
      TIPO
          + "conta-receber-com-status-invalido\",\"title\":\"Operação incompatível com a"
          + " situação da conta\",\"status\":422,\"detail\":\"A operação não é permitida para a"
          + " situação atual da conta a receber.\",\"instance\":\""
          + CONTA_POR_ID
          + "/baixa\",\"code\":\"RECEIVABLE_INVALID_STATUS\""
          + TRACE
          + "}";

  static final String VINCULADA_A_VENDA =
      TIPO
          + "conta-receber-vinculada-a-venda\",\"title\":\"Conta vinculada a uma venda\","
          + "\"status\":422,\"detail\":\"A conta foi gerada por uma venda: ela só é cancelada pelo"
          + " cancelamento da venda.\",\"instance\":\""
          + CONTA_POR_ID
          + "/cancelamento\",\"code\":\"RECEIVABLE_LINKED_TO_SALE\""
          + TRACE
          + "}";

  static final String MOVIMENTO_DUPLICADO =
      TIPO
          + "movimento-de-caixa-duplicado\",\"title\":\"Movimento de caixa duplicado\","
          + "\"status\":409,\"detail\":\"Já existe um movimento de caixa para esta operação."
          + " Recarregue os dados e confira.\",\"instance\":\""
          + CONTA_POR_ID
          + "/baixa\",\"code\":\"CASH_MOVEMENT_DUPLICATE\""
          + TRACE
          + "}";

  static final String VERSAO =
      TIPO
          + "conflito-de-versao\",\"title\":\"Conflito de versão\",\"status\":409,"
          + "\"detail\":\"O registro foi alterado por outra pessoa. Recarregue os dados e tente"
          + " novamente.\",\"instance\":\""
          + CONTA_POR_ID
          + "\",\"code\":\"VERSION_CONFLICT\""
          + TRACE
          + "}";

  static final String ACESSO_NEGADO =
      TIPO
          + "acesso-negado\",\"title\":\"Acesso negado\",\"status\":403,"
          + "\"detail\":\"Você não tem permissão para acessar este recurso.\",\"instance\":\""
          + CONTAS
          + "\",\"code\":\"ACCESS_DENIED\""
          + TRACE
          + "}";
}
