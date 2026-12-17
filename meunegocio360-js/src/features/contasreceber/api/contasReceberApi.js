import { request } from '../../../shared/lib/http'

// Contas a receber da empresa ativa (contrato do RF-BE-008). Componentes nunca chamam fetch: usam
// estas funções por meio dos hooks do TanStack Query (RNF-FE-03, RNF-FE-04). Valores trafegam como
// decimais em string (RNF-033) e `versao` vai no corpo das escritas (RNF-FE-29).

const caminho = (id) => `/contas-receber/${encodeURIComponent(id)}`

function filtrosComuns({ q, clienteId, origem, vencimentoDe, vencimentoAte }) {
  const parametros = new URLSearchParams()
  if (q) parametros.set('q', q)
  if (clienteId) parametros.set('clienteId', clienteId)
  if (origem) parametros.set('origem', origem)
  if (vencimentoDe) parametros.set('vencimentoDe', vencimentoDe)
  if (vencimentoAte) parametros.set('vencimentoAte', vencimentoAte)
  return parametros
}

/** Página de contas; `status` (EM_ABERTO, ABERTA, VENCIDA, PAGA, CANCELADA, TODAS) é aplicado no servidor. */
export function listarContas({
  status = 'EM_ABERTO',
  page = 0,
  size = 20,
  signal,
  ...filtros
} = {}) {
  const parametros = filtrosComuns(filtros)
  parametros.set('status', status)
  parametros.set('page', String(page))
  parametros.set('size', String(size))
  return request(`/contas-receber?${parametros}`, { signal })
}

/** Totais por situação; o servidor ignora o filtro de situação. */
export function resumirContas({ signal, ...filtros } = {}) {
  return request(`/contas-receber/resumo?${filtrosComuns(filtros)}`, { signal })
}

export function obterConta(id, { signal } = {}) {
  return request(caminho(id), { signal })
}

export function lancarConta(dados) {
  return request('/contas-receber', { method: 'POST', body: dados })
}

export function atualizarConta(id, dados) {
  return request(caminho(id), { method: 'PUT', body: dados })
}

export function baixarConta(id, { versao, dataPagamento }) {
  return request(`${caminho(id)}/baixa`, { method: 'POST', body: { dataPagamento, versao } })
}

export function estornarBaixa(id, { versao, motivo }) {
  return request(`${caminho(id)}/estorno`, { method: 'POST', body: { motivo, versao } })
}

export function cancelarConta(id, { versao, motivo }) {
  return request(`${caminho(id)}/cancelamento`, { method: 'POST', body: { motivo, versao } })
}
