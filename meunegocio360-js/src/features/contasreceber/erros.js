import { ApiError } from '../../shared/lib/http'
import { MENSAGEM_EMPRESA_INATIVA, MENSAGEM_FALHA } from '../../shared/lib/errosDeCadastro'

// Erros de negócio de contas a receber (RF-FE-008, "Comportamentos e mensagens"). A decisão é
// sempre pelo `code` da API, nunca pelo texto (RNF-FE-14, RNF-FE-29).

export const MENSAGEM_CLIENTE_INVALIDO = 'Selecione um cliente ativo.'
export const MENSAGEM_CONTA_NAO_ENCONTRADA = 'Conta não encontrada'

const MENSAGENS = Object.freeze({
  RECEIVABLE_INVALID_STATUS: {
    mensagem: 'Esta conta mudou de situação e a operação não é mais possível.',
    recarregar: true,
  },
  RECEIVABLE_LINKED_TO_SALE: {
    mensagem:
      'Esta conta foi gerada por uma venda. Para cancelá-la ou alterar o valor, cancele a venda.',
  },
  VERSION_CONFLICT: {
    mensagem:
      'Esta conta foi alterada por outra pessoa. Recarregue os dados para continuar; o que você digitou só é descartado se você escolher.',
    recarregar: true,
  },
  CASH_MOVEMENT_DUPLICATE: {
    mensagem: 'Este pagamento já foi lançado no caixa.',
    recarregar: true,
  },
  RECEIVABLE_NOT_FOUND: { mensagem: 'Esta conta não existe mais.' },
  COMPANY_NOT_ACTIVE: { mensagem: MENSAGEM_EMPRESA_INATIVA, linkEmpresa: true },
})

/** `{ mensagem, recarregar?, linkEmpresa?, acessoNegado?, falhaGenerica? }` para exibir ao usuário. */
export function descreverErroDaConta(falha) {
  if (falha instanceof ApiError) {
    if (MENSAGENS[falha.code]) {
      return MENSAGENS[falha.code]
    }
    if (falha.status === 403) {
      return { mensagem: 'Seu perfil não tem permissão para esta operação.', acessoNegado: true }
    }
  }
  return { mensagem: MENSAGEM_FALHA, falhaGenerica: true }
}

/** Campo do servidor → campo do formulário; `null` se não se aplica à tela. */
export function campoDoFormulario(campoDoServidor) {
  const campo = String(campoDoServidor ?? '')
  if (campo === 'clienteId') return 'cliente'
  return ['descricao', 'valor', 'vencimento'].includes(campo) ? campo : null
}
