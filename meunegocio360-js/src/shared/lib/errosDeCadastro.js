import { ApiError } from './http'

// Classificação de erros dos cadastros (clientes, fornecedores...). Cada recurso informa os seus
// códigos (ex.: CUSTOMER_*, SUPPLIER_*); a interface decide sempre pelo `code`, nunca pelo texto
// do servidor (RNF-FE-14, RNF-FE-29).

export const MENSAGEM_EMPRESA_INATIVA = 'Cadastre ou ative a empresa para continuar.'
export const MENSAGEM_FALHA =
  'Não foi possível concluir agora. Verifique sua conexão e tente novamente.'

export const ERRO = Object.freeze({
  VALIDACAO: 'validacao',
  DOCUMENTO_DUPLICADO: 'documento-duplicado',
  CONFLITO: 'conflito',
  EMPRESA_INATIVA: 'empresa-inativa',
  COM_HISTORICO: 'com-historico',
  NAO_ENCONTRADO: 'nao-encontrado',
  SEM_PERMISSAO: 'sem-permissao',
  FALHA: 'falha',
})

/**
 * @param falha erro lançado pela camada de API
 * @param codigos `{ documentoDuplicado, comHistorico, naoEncontrado }` do recurso
 */
export function classificarErroDeCadastro(falha, codigos) {
  if (!(falha instanceof ApiError)) return ERRO.FALHA
  switch (falha.code) {
    case 'VALIDATION_ERROR':
      return ERRO.VALIDACAO
    case 'VERSION_CONFLICT':
      return ERRO.CONFLITO
    case 'COMPANY_NOT_ACTIVE':
      return ERRO.EMPRESA_INATIVA
    case codigos.documentoDuplicado:
      return ERRO.DOCUMENTO_DUPLICADO
    case codigos.comHistorico:
      return ERRO.COM_HISTORICO
    case codigos.naoEncontrado:
      return ERRO.NAO_ENCONTRADO
    default:
      return falha.status === 403 ? ERRO.SEM_PERMISSAO : ERRO.FALHA
  }
}

/** Mensagem curta para falhas de ações da lista (inativar, reativar, excluir). */
export function mensagemDaAcao(falha, recurso) {
  switch (classificarErroDeCadastro(falha, recurso.codigos)) {
    case ERRO.CONFLITO:
      return recurso.textos.conflitoNaLista
    case ERRO.NAO_ENCONTRADO:
      return recurso.textos.naoExisteMais
    case ERRO.EMPRESA_INATIVA:
      return MENSAGEM_EMPRESA_INATIVA
    case ERRO.SEM_PERMISSAO:
      return recurso.textos.semPermissao
    default:
      return MENSAGEM_FALHA
  }
}
