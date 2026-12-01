import { request } from '../../../shared/lib/http'

// Fornecedores da empresa ativa (contrato do RF-BE-004). Componentes nunca chamam fetch: usam estas
// funções por meio dos hooks do TanStack Query (RNF-FE-03, RNF-FE-04).

const caminho = (id) => `/fornecedores/${encodeURIComponent(id)}`

/**
 * Página de fornecedores. `q` busca por nome ou documento (com ou sem máscara); `signal` permite
 * ao TanStack Query cancelar a busca anterior quando o termo muda.
 */
export function listarFornecedores({
  q = '',
  situacao = 'ATIVO',
  page = 0,
  size = 20,
  signal,
} = {}) {
  const parametros = new URLSearchParams({ situacao, page: String(page), size: String(size) })
  if (q) {
    parametros.set('q', q)
  }
  return request(`/fornecedores?${parametros}`, { signal })
}

export function obterFornecedor(id, { signal } = {}) {
  return request(caminho(id), { signal })
}

export function cadastrarFornecedor(dados) {
  return request('/fornecedores', { method: 'POST', body: dados })
}

export function atualizarFornecedor(id, dados) {
  return request(caminho(id), { method: 'PUT', body: dados })
}

export function alterarSituacaoDoFornecedor(id, { ativo, versao }) {
  return request(`${caminho(id)}/situacao`, { method: 'PATCH', body: { ativo, versao } })
}

export function excluirFornecedor(id) {
  return request(caminho(id), { method: 'DELETE' })
}
