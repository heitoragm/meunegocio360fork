package br.com.meunegocio360.core.venda.api;

/**
 * Exemplos de problem+json das vendas exibidos no OpenAPI (RNF-030). São constantes de compilação
 * porque são usadas dentro de anotações.
 */
final class ExemplosDeErro {

  private ExemplosDeErro() {}

  private static final String TIPO = "{\"type\":\"https://meunegocio360.com.br/problemas/";
  private static final String TRACE = ",\"traceId\":\"9f1c2e7a-0000-0000-0000-000000000000\"";
  private static final String VENDAS = "/api/v1/vendas";
  private static final String VENDA_POR_ID = "/api/v1/vendas/0b6c3f4e-8d21-4a77-9c1e-5a2d7e9f1a30";

  static final String QUANTIDADE_INVALIDA =
      TIPO
          + "validacao\",\"title\":\"Dados inválidos\",\"status\":400,"
          + "\"detail\":\"Um ou mais campos são inválidos.\",\"instance\":\""
          + VENDAS
          + "\",\"code\":\"VALIDATION_ERROR\""
          + TRACE
          + ",\"errors\":[{\"field\":\"itens[0].quantidade\",\"message\":\"deve ser um decimal"
          + " maior que zero em string, com ponto e até 3 casas (ex.: \\\"2.500\\\"), até"
          + " 999999.999\"}]}";

  static final String NAO_ENCONTRADA =
      TIPO
          + "venda-nao-encontrada\",\"title\":\"Venda não encontrada\",\"status\":404,"
          + "\"detail\":\"A venda informada não existe.\",\"instance\":\""
          + VENDA_POR_ID
          + "\",\"code\":\"SALE_NOT_FOUND\""
          + TRACE
          + "}";

  static final String CLIENTE_INVALIDO =
      TIPO
          + "cliente-invalido\",\"title\":\"Cliente inválido\",\"status\":422,"
          + "\"detail\":\"O cliente informado não existe ou está inativo.\",\"instance\":\""
          + VENDAS
          + "\",\"code\":\"CUSTOMER_INVALID\""
          + TRACE
          + ",\"errors\":[{\"field\":\"clienteId\",\"message\":\"deve ser um cliente ativo da"
          + " empresa\"}]}";

  static final String ITEM_INVALIDO =
      TIPO
          + "item-invalido\",\"title\":\"Item inválido\",\"status\":422,"
          + "\"detail\":\"O item informado não existe ou está inativo.\",\"instance\":\""
          + VENDAS
          + "\",\"code\":\"ITEM_INVALID\""
          + TRACE
          + ",\"errors\":[{\"field\":\"itens[1].itemCatalogoId\",\"message\":\"deve ser um item"
          + " ativo do catálogo da empresa\"}]}";

  static final String TOTAL_ACIMA_DO_LIMITE =
      TIPO
          + "limite-do-total-da-venda\",\"title\":\"Total acima do limite\",\"status\":422,"
          + "\"detail\":\"O total de um item ou da venda excede 9999999999.99.\","
          + "\"instance\":\""
          + VENDAS
          + "\",\"code\":\"SALE_TOTAL_LIMIT_EXCEEDED\""
          + TRACE
          + "}";

  static final String STATUS_INVALIDO =
      TIPO
          + "venda-com-status-invalido\",\"title\":\"Operação incompatível com o status da"
          + " venda\",\"status\":422,\"detail\":\"A operação não é permitida para o status atual"
          + " da venda.\",\"instance\":\""
          + VENDA_POR_ID
          + "\",\"code\":\"SALE_INVALID_STATUS\""
          + TRACE
          + "}";

  static final String SEM_ITENS =
      TIPO
          + "venda-sem-itens\",\"title\":\"Venda sem itens\",\"status\":422,"
          + "\"detail\":\"Inclua ao menos um item para confirmar a venda.\",\"instance\":\""
          + VENDA_POR_ID
          + "/confirmacao\",\"code\":\"SALE_WITHOUT_ITEMS\""
          + TRACE
          + "}";

  static final String TOTAL_ZERO =
      TIPO
          + "venda-com-total-zerado\",\"title\":\"Venda com total zero\",\"status\":422,"
          + "\"detail\":\"O total da venda deve ser maior que zero para confirmá-la.\","
          + "\"instance\":\""
          + VENDA_POR_ID
          + "/confirmacao\",\"code\":\"SALE_TOTAL_ZERO\""
          + TRACE
          + "}";

  static final String CONTAS_PAGAS =
      TIPO
          + "venda-com-contas-pagas\",\"title\":\"Venda com conta a receber paga\","
          + "\"status\":422,\"detail\":\"A venda possui conta a receber paga. Estorne a baixa no"
          + " financeiro antes de cancelar.\",\"instance\":\""
          + VENDA_POR_ID
          + "/cancelamento\",\"code\":\"SALE_HAS_PAID_RECEIVABLES\""
          + TRACE
          + "}";

  static final String VERSAO =
      TIPO
          + "conflito-de-versao\",\"title\":\"Conflito de versão\",\"status\":409,"
          + "\"detail\":\"O registro foi alterado por outra pessoa. Recarregue os dados e tente"
          + " novamente.\",\"instance\":\""
          + VENDA_POR_ID
          + "\",\"code\":\"VERSION_CONFLICT\""
          + TRACE
          + "}";

  static final String ACESSO_NEGADO =
      TIPO
          + "acesso-negado\",\"title\":\"Acesso negado\",\"status\":403,"
          + "\"detail\":\"Você não tem permissão para acessar este recurso.\",\"instance\":\""
          + VENDAS
          + "\",\"code\":\"ACCESS_DENIED\""
          + TRACE
          + "}";
}
