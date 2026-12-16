// Cálculo monetário sem float (RNF-FE-28, RF-FE-007): quantidade em milésimos e preço em centavos,
// ambos BigInt. Reproduz a regra do servidor (RN-04 do RF-BE-007): total da linha = quantidade ×
// preço, arredondado a 2 casas com half-up; total da venda = soma dos totais das linhas.
// Exemplos: 2,5 × 89,90 = 224,75; 1,5 × 0,05 = 0,08.

import { mascararMoeda } from './moeda'

const MILESIMOS_POR_UNIDADE = 1000n
const MAXIMO_DE_DIGITOS_DA_QUANTIDADE = 6

/** Máscara da quantidade a cada tecla: dígitos, uma vírgula e até 3 casas (ex.: "2,500"). */
export function mascararQuantidade(texto) {
  const limpo = String(texto ?? '').replace(/[^\d,]/g, '')
  const posicao = limpo.indexOf(',')
  if (posicao < 0) {
    return limpo.replace(/^0+(?=\d)/, '').slice(0, MAXIMO_DE_DIGITOS_DA_QUANTIDADE)
  }
  const inteiro = limpo.slice(0, posicao).replace(/^0+(?=\d)/, '') || '0'
  const decimais = limpo
    .slice(posicao + 1)
    .replace(/,/g, '')
    .slice(0, 3)
  return `${inteiro.slice(0, MAXIMO_DE_DIGITOS_DA_QUANTIDADE)},${decimais}`
}

/** "2,5" → 2500n (milésimos); `null` quando o texto não é uma quantidade válida. */
export function quantidadeEmMilesimos(texto) {
  const valor = String(texto ?? '').trim()
  if (!/^\d{1,6}(,\d{0,3})?$/.test(valor)) {
    return null
  }
  const [inteiro, decimais = ''] = valor.split(',')
  return BigInt(inteiro) * MILESIMOS_POR_UNIDADE + BigInt(decimais.padEnd(3, '0'))
}

/** "89,90" ou "1.234,5" → 8990n (centavos); `null` quando vazio, negativo ou inválido. */
export function precoEmCentavos(texto) {
  const valor = String(texto ?? '').trim()
  if (!/^\d{1,3}(\.\d{3})*(,\d{0,2})?$|^\d{1,10}(,\d{0,2})?$/.test(valor)) {
    return null
  }
  const [inteiro, decimais = ''] = valor.split(',')
  return BigInt(inteiro.replaceAll('.', '')) * 100n + BigInt(decimais.padEnd(2, '0'))
}

/** Total da linha em centavos: (milésimos × centavos) ÷ 1000, half-up. */
export function totalDaLinhaEmCentavos(milesimos, centavos) {
  return (milesimos * centavos + 500n) / MILESIMOS_POR_UNIDADE
}

/** Total da linha a partir dos textos digitados; `null` se algum valor ainda não for válido. */
export function totalDaLinha(quantidade, preco) {
  const milesimos = quantidadeEmMilesimos(quantidade)
  const centavos = precoEmCentavos(preco)
  if (milesimos === null || centavos === null) {
    return null
  }
  return totalDaLinhaEmCentavos(milesimos, centavos)
}

/** Soma de totais em centavos; linhas ainda inválidas (`null`) valem zero na prévia. */
export function somarTotais(totais) {
  return totais.reduce((soma, total) => soma + (total ?? 0n), 0n)
}

/** 37475n → "374,75" (agrupa milhares: "1.234,50"). */
export function centavosParaTexto(centavos) {
  const negativo = centavos < 0n
  const absoluto = negativo ? -centavos : centavos
  const inteiro = (absoluto / 100n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  const resto = (absoluto % 100n).toString().padStart(2, '0')
  return `${negativo ? '-' : ''}${inteiro},${resto}`
}

/** 37475n → "R$ 374,75". */
export function formatarCentavos(centavos) {
  return `R$ ${centavosParaTexto(centavos)}`
}

/** "2,5" → "2.500": a quantidade como a API espera (decimal em string, 3 casas). */
export function quantidadeParaDecimal(texto) {
  const milesimos = quantidadeEmMilesimos(texto)
  if (milesimos === null) {
    return ''
  }
  return `${milesimos / MILESIMOS_POR_UNIDADE}.${(milesimos % MILESIMOS_POR_UNIDADE).toString().padStart(3, '0')}`
}

/** "2.500" (da API) → "2,5"; sem zeros à direita na parte decimal. */
export function quantidadeDeDecimal(decimal) {
  if (decimal == null || decimal === '') {
    return ''
  }
  const [inteiro, decimais = ''] = String(decimal).split('.')
  const semZeros = decimais.replace(/0+$/, '')
  return semZeros ? `${inteiro},${semZeros}` : inteiro
}

/** "R$" da API ("89.90") → texto do campo ("89,90"). Reaproveita a máscara de moeda. */
export function precoDeDecimal(decimal) {
  return mascararMoeda(String(decimal ?? '').replace('.', ','))
}

/** "224.75" (da API) → "R$ 224,75", sem passar por Number. */
export function formatarDecimalDaApi(decimal) {
  const centavos = precoEmCentavos(precoDeDecimal(decimal))
  return centavos === null ? '—' : formatarCentavos(centavos)
}
