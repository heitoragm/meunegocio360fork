import { request } from '../../../shared/lib/http'

// Vendas da empresa ativa (contrato do RF-BE-007). Componentes nunca chamam fetch: usam estas
// funções por meio dos hooks do TanStack Query (RNF-FE-03, RNF-FE-04). Quantidades e valores
// trafegam como decimais em string (RNF-033) e nenhum total é enviado (RN-04).

const caminho = (id) => `/vendas/${encodeURIComponent(id)}`

/**
 * Página de vendas. Os filtros combinam entre si e são aplicados NO SERVIDOR: `q` (número da venda
 * ou nome do cliente), `status` (TODAS, RASCUNHO, CONFIRMADA ou CANCELADA), `clienteId` e o
 * período `de`/`ate` (AAAA-MM-DD, inclusivos). `signal` permite cancelar a busca anterior.
 */
export function listarVendas({
  q = '',
  status = 'TODAS',
  clienteId,
  de,
  ate,
  page = 0,
  size = 20,
  signal,
} = {}) {
  const parametros = new URLSearchParams({ status, page: String(page), size: String(size) })
  if (q) parametros.set('q', q)
  if (clienteId) parametros.set('clienteId', clienteId)
  if (de) parametros.set('de', de)
  if (ate) parametros.set('ate', ate)
  return request(`/vendas?${parametros}`, { signal })
}

export function obterVenda(id, { signal } = {}) {
  return request(caminho(id), { signal })
}

export function criarVenda(dados) {
  return request('/vendas', { method: 'POST', body: dados })
}

export function atualizarVenda(id, dados) {
  return request(caminho(id), { method: 'PUT', body: dados })
}

export function excluirVenda(id) {
  return request(caminho(id), { method: 'DELETE' })
}

export function confirmarVenda(id, { versao, parcelas, primeiroVencimento }) {
  return request(`${caminho(id)}/confirmacao`, {
    method: 'POST',
    body: { versao, parcelas, primeiroVencimento },
  })
}

export function cancelarVenda(id, { versao, motivo }) {
  return request(`${caminho(id)}/cancelamento`, { method: 'POST', body: { versao, motivo } })
}
