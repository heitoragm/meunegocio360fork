import { ApiError } from '../../shared/lib/http'
import { MENSAGEM_EMPRESA_INATIVA, MENSAGEM_FALHA } from '../../shared/lib/errosDeCadastro'

// Erros de negócio de vendas (RF-FE-007, "Comportamentos e mensagens"). A decisão é sempre pelo
// `code` da API, nunca pelo texto (RNF-FE-14, RNF-FE-29).

export const MENSAGEM_SEM_ITENS = 'Adicione ao menos um item para confirmar a venda.'
export const MENSAGEM_ITEM_INVALIDO =
  'Este item está inativo ou não existe mais. Remova-o ou escolha outro.'
export const MENSAGEM_CLIENTE_INVALIDO = 'Selecione um cliente ativo.'
export const MENSAGEM_VENDA_NAO_ENCONTRADA = 'Venda não encontrada'

const MENSAGENS = Object.freeze({
  SALE_WITHOUT_ITEMS: { mensagem: MENSAGEM_SEM_ITENS },
  SALE_TOTAL_ZERO: {
    mensagem: 'O total da venda precisa ser maior que zero para gerar a cobrança.',
  },
  SALE_TOTAL_LIMIT_EXCEEDED: {
    mensagem: 'O total do item ou da venda excede o limite permitido.',
  },
  SALE_INVALID_STATUS: {
    mensagem: 'Esta venda mudou de situação e a operação não é mais possível.',
    recarregar: true,
  },
  SALE_HAS_PAID_RECEIVABLES: {
    mensagem:
      'Esta venda possui contas a receber já pagas e não pode ser cancelada. O financeiro precisa estornar os pagamentos antes.',
  },
  SALE_NOT_FOUND: { mensagem: 'Esta venda não existe mais.' },
  VERSION_CONFLICT: {
    mensagem:
      'Esta venda foi alterada por outra pessoa. Recarregue os dados para continuar; o que você digitou só é descartado se você escolher.',
    recarregar: true,
  },
  COMPANY_NOT_ACTIVE: { mensagem: MENSAGEM_EMPRESA_INATIVA, linkEmpresa: true },
})

/** `{ mensagem, recarregar?, linkEmpresa?, acessoNegado? }` para exibir ao usuário. */
export function descreverErroDaVenda(falha) {
  if (falha instanceof ApiError) {
    if (MENSAGENS[falha.code]) {
      return MENSAGENS[falha.code]
    }
    if (falha.status === 403) {
      return { mensagem: 'Seu perfil não tem permissão para esta operação.', acessoNegado: true }
    }
  }
  return { mensagem: MENSAGEM_FALHA }
}

/** "itens[0].precoUnitario" (servidor) → "itens.0.preco" (formulário); `null` se não se aplica. */
export function campoDoFormulario(campoDoServidor) {
  const campo = String(campoDoServidor ?? '')
    .replace(/\[(\d+)\]/g, '.$1')
    .replace('precoUnitario', 'preco')
  if (campo === 'clienteId') return 'cliente'
  return /^(cliente|dataVenda|observacao|itens(\.\d+\.(quantidade|preco|itemCatalogoId))?)$/.test(
    campo,
  )
    ? campo
    : null
}
