import { z } from 'zod'
import { deDecimal, digitosInteiros, paraDecimal } from '../../shared/lib/moeda'

// Item do catálogo (RF-FE-005, "Formulário do item"), espelhando o RF-BE-005 (RN-02 a RN-04).
// Produto e serviço são o MESMO cadastro, distinguidos por `tipo`. Não há estoque mínimo: o campo
// existe só no banco e nunca é exibido nem enviado (RN-07).

export const TIPO_ITEM = Object.freeze({ PRODUTO: 'PRODUTO', SERVICO: 'SERVICO' })

export const ROTULO_TIPO_ITEM = Object.freeze({
  [TIPO_ITEM.PRODUTO]: 'Produto',
  [TIPO_ITEM.SERVICO]: 'Serviço',
})

/** Unidade sugerida para cada tipo (RN-04). */
export const UNIDADE_PADRAO = Object.freeze({
  [TIPO_ITEM.PRODUTO]: 'UN',
  [TIPO_ITEM.SERVICO]: 'H',
})

export const LIMITE_DA_DESCRICAO = 500

const MENSAGEM_NOME = 'Informe o nome.'
const MENSAGEM_UNIDADE = 'Informe a unidade.'
const FORMATO_DO_PRECO = /^\d{1,3}(\.\d{3})*(,\d{0,2})?$/

/** Preço digitado com a máscara pt-BR ("1.234,50"); `null` quando válido. */
function mensagemDoPreco(preco) {
  const texto = preco.trim()
  if (texto === '') return 'Informe o preço.'
  if (texto.startsWith('-')) return 'O preço não pode ser negativo.'
  if (digitosInteiros(texto) > 10) return 'O preço máximo é R$ 9.999.999.999,99.'
  if (!FORMATO_DO_PRECO.test(texto)) return 'Informe um preço válido, como 1.234,50.'
  return null
}

/**
 * Formulário do item (RNF-FE-20). Na saída, o preço vai como decimal em string ("89.90",
 * RNF-FE-28, RNF-033) e os opcionais vazios como null. Campos que não estão aqui (ex.: a
 * categoria atual exibida na edição) são descartados e nunca chegam à API.
 */
export const itemSchema = z
  .object({
    tipo: z.enum(Object.values(TIPO_ITEM), 'Selecione o tipo.'),
    codigo: z.string().trim().max(40, 'O código deve ter no máximo 40 caracteres.'),
    nome: z.string().trim().min(1, MENSAGEM_NOME).min(2, MENSAGEM_NOME).max(150, MENSAGEM_NOME),
    descricao: z
      .string()
      .trim()
      .max(
        LIMITE_DA_DESCRICAO,
        `A descrição deve ter no máximo ${LIMITE_DA_DESCRICAO} caracteres.`,
      ),
    categoriaId: z.string(),
    unidade: z
      .string()
      .trim()
      .min(1, MENSAGEM_UNIDADE)
      .regex(/^[A-Z]{1,6}$/, 'Use de 1 a 6 letras, sem acentos (ex.: UN, KG, H).'),
    preco: z.string().superRefine((preco, ctx) => {
      const mensagem = mensagemDoPreco(preco)
      if (mensagem) {
        ctx.addIssue({ code: 'custom', message: mensagem })
      }
    }),
  })
  .transform((dados) => ({
    tipo: dados.tipo,
    codigo: dados.codigo || null,
    nome: dados.nome,
    descricao: dados.descricao || null,
    unidade: dados.unidade,
    preco: paraDecimal(dados.preco),
    categoriaId: dados.categoriaId || null,
  }))

/** Campos do formulário, na ordem da tela (usada para ligar errors[] do servidor). */
export const CAMPOS_DO_ITEM = [
  'tipo',
  'codigo',
  'nome',
  'descricao',
  'categoriaId',
  'unidade',
  'preco',
]

export const VALORES_VAZIOS_DO_ITEM = Object.freeze({
  tipo: '',
  codigo: '',
  nome: '',
  descricao: '',
  categoriaId: '',
  unidade: '',
  preco: '',
})

/** Valores do formulário de edição a partir do item da API. */
export function valoresDoFormularioDeItem(item) {
  return {
    tipo: item.tipo,
    codigo: item.codigo ?? '',
    nome: item.nome,
    descricao: item.descricao ?? '',
    categoriaId: item.categoria?.id ?? '',
    unidade: item.unidade,
    preco: deDecimal(item.preco),
  }
}
