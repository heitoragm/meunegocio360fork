import { z } from 'zod'
import { formatarData, hojeNoFuso, rotuloDeDias } from '../../shared/lib/datas'
import { deDecimal, paraDecimal } from '../../shared/lib/moeda'
import { precoEmCentavos } from '../../shared/lib/money'

// Conta a receber (RF-FE-008), espelhando o RF-BE-008. A situação (`status`, `diasEmAtraso`) vem
// pronta do servidor: o navegador não decide sozinho quem está vencida. O servidor continua sendo
// a fonte da verdade (RNF-020): as regras abaixo são só experiência de uso.

export const STATUS_CONTA = Object.freeze({
  ABERTA: 'ABERTA',
  VENCIDA: 'VENCIDA',
  PAGA: 'PAGA',
  CANCELADA: 'CANCELADA',
})

export const ORIGEM_CONTA = Object.freeze({ MANUAL: 'MANUAL', VENDA: 'VENDA' })

/** Operações com modal, a partir da lista ou do detalhe. */
export const ACAO = Object.freeze({
  BAIXA: 'BAIXA',
  ESTORNO: 'ESTORNO',
  CANCELAMENTO: 'CANCELAMENTO',
})

export const LIMITE_DO_MOTIVO = { minimo: 5, maximo: 300 }
const MAXIMO_EM_CENTAVOS = 999_999_999_999n

/** Contas que ainda aceitam baixa, edição e cancelamento. */
export const emAberto = (conta) =>
  conta.status === STATUS_CONTA.ABERTA || conta.status === STATUS_CONTA.VENCIDA

export const ehDeVenda = (conta) => conta.origem === ORIGEM_CONTA.VENDA

/**
 * Texto da situação (RNF-060: nunca só cor). "Vence hoje" usa a data de hoje no fuso da empresa;
 * "Vencida há N dias" usa `diasEmAtraso` do servidor.
 */
export function rotuloDaSituacao(conta, fuso) {
  switch (conta.status) {
    case STATUS_CONTA.VENCIDA:
      return `Vencida há ${rotuloDeDias(conta.diasEmAtraso)}`
    case STATUS_CONTA.PAGA:
      return `Paga em ${formatarData(conta.dataPagamento)}`
    case STATUS_CONTA.CANCELADA:
      return 'Cancelada'
    default:
      return conta.vencimento === hojeNoFuso(fuso) ? 'Vence hoje' : 'A vencer'
  }
}

/** Filtro de situação da lista; os cartões do resumo usam as mesmas chaves. */
export const OPCOES_DE_SITUACAO = Object.freeze([
  { valor: 'EM_ABERTO', rotulo: 'Em aberto' },
  { valor: 'ABERTA', rotulo: 'A vencer' },
  { valor: 'VENCIDA', rotulo: 'Vencidas' },
  { valor: 'PAGA', rotulo: 'Pagas' },
  { valor: 'CANCELADA', rotulo: 'Canceladas' },
  { valor: 'TODAS', rotulo: 'Todas' },
])

export const OPCOES_DE_ORIGEM = Object.freeze([
  { valor: '', rotulo: 'Todas' },
  { valor: ORIGEM_CONTA.MANUAL, rotulo: 'Manual' },
  { valor: ORIGEM_CONTA.VENDA, rotulo: 'Venda' },
])

function mensagemDoValor(texto) {
  const valor = texto.trim()
  if (valor === '') return 'Informe o valor.'
  const centavos = valor.startsWith('-') ? null : precoEmCentavos(valor)
  if (centavos === null) return 'Informe um valor válido, como 250,00.'
  if (centavos === 0n) return 'O valor deve ser maior que zero.'
  return centavos > MAXIMO_EM_CENTAVOS ? 'O valor máximo é R$ 9.999.999.999,99.' : null
}

/**
 * Formulário da conta (RNF-FE-20). Na saída o valor vai como "250.00" (decimal em string) e a
 * empresa nunca é enviada (RNF-096).
 */
export const contaSchema = z
  .object({
    cliente: z
      .object({ id: z.string().min(1) })
      .nullable()
      .refine(Boolean, 'Selecione o cliente.'),
    descricao: z
      .string()
      .trim()
      .min(1, 'Informe a descrição.')
      .min(3, 'A descrição deve ter ao menos 3 caracteres.')
      .max(200, 'A descrição deve ter no máximo 200 caracteres.'),
    valor: z.string().superRefine((valor, ctx) => {
      const mensagem = mensagemDoValor(valor)
      if (mensagem) ctx.addIssue({ code: 'custom', message: mensagem })
    }),
    vencimento: z.string().min(1, 'Informe o vencimento.'),
  })
  .transform((dados) => ({
    clienteId: dados.cliente.id,
    descricao: dados.descricao,
    valor: paraDecimal(dados.valor),
    vencimento: dados.vencimento,
  }))

export const CAMPOS_DA_CONTA = ['clienteId', 'descricao', 'valor', 'vencimento']

export function valoresVaziosDaConta(fusoHorario) {
  return { cliente: null, descricao: '', valor: '', vencimento: hojeNoFuso(fusoHorario) }
}

export function valoresDoFormularioDeConta(conta) {
  return {
    cliente: { id: conta.cliente.id, nome: conta.cliente.nome, documento: conta.cliente.documento },
    descricao: conta.descricao,
    valor: deDecimal(conta.valor),
    vencimento: conta.vencimento,
  }
}
