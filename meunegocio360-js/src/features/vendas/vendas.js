import { z } from 'zod'
import { hojeNoFuso } from '../../shared/lib/datas'
import {
  precoDeDecimal,
  precoEmCentavos,
  quantidadeDeDecimal,
  quantidadeEmMilesimos,
  quantidadeParaDecimal,
} from '../../shared/lib/money'
import { paraDecimal } from '../../shared/lib/moeda'

// Venda (RF-FE-007), espelhando o RF-BE-007: validações do formulário, valores iniciais e textos.
// O servidor continua sendo a fonte da verdade (RNF-020): estas regras são só experiência de uso.

export const STATUS_VENDA = Object.freeze({
  RASCUNHO: 'RASCUNHO',
  CONFIRMADA: 'CONFIRMADA',
  CANCELADA: 'CANCELADA',
})

export const ROTULO_STATUS_VENDA = Object.freeze({
  [STATUS_VENDA.RASCUNHO]: 'Rascunho',
  [STATUS_VENDA.CONFIRMADA]: 'Confirmada',
  [STATUS_VENDA.CANCELADA]: 'Cancelada',
})

export const LIMITE_DA_OBSERVACAO = 500
export const MAXIMO_DE_ITENS = 100
export const LIMITE_DO_MOTIVO = { minimo: 5, maximo: 300 }
export const MAXIMO_DE_PARCELAS = 12
const MAXIMO_EM_CENTAVOS = 999_999_999_999n

const MENSAGEM_QUANTIDADE = 'Informe uma quantidade maior que zero.'

function mensagemDaQuantidade(texto) {
  const valor = texto.trim()
  if (valor === '') return MENSAGEM_QUANTIDADE
  const milesimos = quantidadeEmMilesimos(valor)
  if (milesimos === null) return 'Use até 3 casas decimais, como 2,5.'
  return milesimos > 0n ? null : MENSAGEM_QUANTIDADE
}

function mensagemDoPreco(texto) {
  const valor = texto.trim()
  if (valor === '') return 'Informe o preço.'
  if (valor.startsWith('-')) return 'O preço não pode ser negativo.'
  const centavos = precoEmCentavos(valor)
  if (centavos === null) return 'Informe um preço válido, como 89,90.'
  return centavos > MAXIMO_EM_CENTAVOS ? 'O preço máximo é R$ 9.999.999.999,99.' : null
}

const comMensagem = (verificar) => (valor, ctx) => {
  const mensagem = verificar(valor)
  if (mensagem) {
    ctx.addIssue({ code: 'custom', message: mensagem })
  }
}

const linhaSchema = z.object({
  itemCatalogoId: z.string().min(1),
  quantidade: z.string().superRefine(comMensagem(mensagemDaQuantidade)),
  preco: z.string().superRefine(comMensagem(mensagemDoPreco)),
})

/**
 * Formulário da venda (RNF-FE-20). Na saída, a quantidade vai como "2.500" e o preço como "89.90";
 * não há nenhum campo de total e a empresa nunca é enviada (RN-01, RN-04). A linha só carrega o
 * que a API aceita: nome, código e tipo do item existem no formulário apenas para exibição.
 */
export const vendaSchema = z
  .object({
    cliente: z
      .object({ id: z.string().min(1) })
      .nullable()
      .refine(Boolean, 'Selecione o cliente.'),
    dataVenda: z.string().min(1, 'Informe a data da venda.'),
    observacao: z
      .string()
      .trim()
      .max(
        LIMITE_DA_OBSERVACAO,
        `A observação deve ter no máximo ${LIMITE_DA_OBSERVACAO} caracteres.`,
      ),
    itens: z.array(linhaSchema).max(MAXIMO_DE_ITENS, `Use no máximo ${MAXIMO_DE_ITENS} itens.`),
  })
  .transform((dados) => ({
    clienteId: dados.cliente.id,
    dataVenda: dados.dataVenda,
    observacao: dados.observacao || null,
    itens: dados.itens.map((linha) => ({
      itemCatalogoId: linha.itemCatalogoId,
      quantidade: quantidadeParaDecimal(linha.quantidade),
      precoUnitario: paraDecimal(linha.preco),
    })),
  }))

/** Campos do formulário ligados aos erros `errors[]` do servidor (itens[n].quantidade etc.). */
export const CAMPOS_DA_VENDA = ['clienteId', 'dataVenda', 'observacao', 'itens']

export function valoresVaziosDaVenda(fusoHorario) {
  return { cliente: null, dataVenda: hojeNoFuso(fusoHorario), observacao: '', itens: [] }
}

/** Nova linha a partir do item escolhido no ItemCatalogoSelect: quantidade 1 e preço do catálogo. */
export function linhaDoItem(item) {
  return {
    itemCatalogoId: item.id,
    nome: item.nome,
    codigo: item.codigo ?? '',
    tipo: item.tipo,
    quantidade: '1',
    preco: precoDeDecimal(item.preco),
  }
}

/** Valores do formulário a partir da venda devolvida pela API. */
export function valoresDoFormularioDeVenda(venda) {
  return {
    cliente: { id: venda.cliente.id, nome: venda.cliente.nome, documento: venda.cliente.documento },
    dataVenda: venda.dataVenda,
    observacao: venda.observacao ?? '',
    itens: venda.itens.map((item) => ({
      itemCatalogoId: item.itemCatalogoId,
      nome: item.nome,
      codigo: item.codigo ?? '',
      tipo: item.tipo,
      quantidade: quantidadeDeDecimal(item.quantidade),
      preco: precoDeDecimal(item.precoUnitario),
    })),
  }
}
