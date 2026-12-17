// Datas e horas (RNF-033): datas de negócio trafegam como "AAAA-MM-DD" e instantes em ISO 8601 UTC.
// As datas de negócio são formatadas só por texto, sem `Date`, para não sofrer deslocamento de
// fuso; os instantes são exibidos no fuso da empresa (RF-FE-007).

export const FUSO_PADRAO = 'America/Sao_Paulo'

/** Hoje ("AAAA-MM-DD") no fuso da empresa. */
export function hojeNoFuso(fuso = FUSO_PADRAO) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: fuso,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

/** "2026-12-10" → "10/12/2026". */
export function formatarData(dataIso) {
  if (!dataIso) {
    return '—'
  }
  const [ano, mes, dia] = dataIso.split('-')
  return `${dia}/${mes}/${ano}`
}

/** Instante ISO UTC → "10/12/2026 14:30", no fuso da empresa. */
export function formatarDataHora(instante, fuso = FUSO_PADRAO) {
  if (!instante) {
    return '—'
  }
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: fuso,
    dateStyle: 'short',
    timeStyle: 'short',
  })
    .format(new Date(instante))
    .replace(',', '')
}

/** 1 → "1 dia"; 3 → "3 dias". */
export function rotuloDeDias(dias) {
  return dias === 1 ? '1 dia' : `${dias} dias`
}
