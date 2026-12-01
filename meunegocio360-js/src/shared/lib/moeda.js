// Valores monetários em pt-BR (RNF-FE-28, RNF-033). Tudo é feito sobre texto, sem Number/float:
// "1.234,50" na tela vira "1234.50" na API, sem nenhum arredondamento no caminho.

const MAXIMO_DE_DIGITOS_INTEIROS = 10

/**
 * Máscara aplicada a cada tecla: dígitos com pontos de milhar, uma vírgula e até 2 casas. O "-"
 * inicial é mantido de propósito, para que a validação diga "O preço não pode ser negativo." em
 * vez de trocar o valor sem avisar. O zero pode ser digitado.
 */
export function mascararMoeda(texto) {
  const bruto = String(texto ?? '')
  const negativo = bruto.trimStart().startsWith('-')
  const limpo = bruto.replace(/[^\d,]/g, '')
  const posicaoDaVirgula = limpo.indexOf(',')
  const temVirgula = posicaoDaVirgula >= 0
  const inteiroBruto = temVirgula ? limpo.slice(0, posicaoDaVirgula) : limpo
  const decimais = temVirgula
    ? limpo
        .slice(posicaoDaVirgula + 1)
        .replace(/,/g, '')
        .slice(0, 2)
    : ''

  let inteiro = inteiroBruto.replace(/^0+(?=\d)/, '').slice(0, MAXIMO_DE_DIGITOS_INTEIROS)
  if (inteiro === '' && temVirgula) {
    inteiro = '0'
  }
  const sinal = negativo ? '-' : ''
  return `${sinal}${agruparMilhares(inteiro)}${temVirgula ? `,${decimais}` : ''}`
}

/** Ao sair do campo: sempre duas casas ("1.234,5" → "1.234,50", "0" → "0,00"). */
export function normalizarMoeda(texto) {
  const mascarado = mascararMoeda(texto)
  if (!/\d/.test(mascarado)) {
    return mascarado
  }
  const [inteiro, decimais = ''] = mascarado.split(',')
  return `${inteiro},${decimais.padEnd(2, '0')}`
}

/** "1.234,5" → "1234.50": o formato que a API espera (decimal em string, ponto, 2 casas). */
export function paraDecimal(texto) {
  const [inteiro, decimais = ''] = normalizarMoeda(texto).split(',')
  const sinal = inteiro.startsWith('-') ? '-' : ''
  const digitos = inteiro.replace(/\D/g, '') || '0'
  return `${sinal}${digitos}.${decimais.padEnd(2, '0')}`
}

/** "1234.5" (da API) → "1.234,50" (para o campo de edição). */
export function deDecimal(decimal) {
  if (decimal == null || decimal === '') {
    return ''
  }
  const texto = String(decimal)
  const sinal = texto.startsWith('-') ? '-' : ''
  const [inteiro, decimais = ''] = texto.replace('-', '').split('.')
  const semZeros = inteiro.replace(/^0+(?=\d)/, '') || '0'
  return `${sinal}${agruparMilhares(semZeros)},${decimais.padEnd(2, '0').slice(0, 2)}`
}

/** "1234.5" → "R$ 1.234,50", para exibição em listas e sugestões. */
export function formatarMoeda(decimal) {
  const valor = deDecimal(decimal)
  return valor ? `R$ ${valor}` : '—'
}

/** Quantidade de dígitos da parte inteira de um valor digitado (para o limite do backend). */
export function digitosInteiros(texto) {
  return String(texto ?? '')
    .split(',')[0]
    .replace(/\D/g, '').length
}

function agruparMilhares(digitos) {
  return digitos.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}
