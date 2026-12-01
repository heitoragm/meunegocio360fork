import { request } from '../../../shared/lib/http'

// Itens do catálogo da empresa ativa (contrato do RF-BE-005). Componentes nunca chamam fetch: usam
// estas funções por meio dos hooks do TanStack Query (RNF-FE-03, RNF-FE-04). O preço trafega como
// decimal em string (RNF-033) e não existe estoque mínimo na API (RN-07).

const caminho = (id) => `/itens-catalogo/${encodeURIComponent(id)}`

/**
 * Página do catálogo. Os filtros são aplicados NO SERVIDOR e combinam entre si: `q` (nome ou
 * código), `tipo` (PRODUTO ou SERVICO; telas de estoque DEVEM enviar PRODUTO), `categoriaId` e
 * `situacao`. `signal` permite ao TanStack Query cancelar a busca anterior.
 */
export function listarItensCatalogo({
  q = '',
  tipo,
  categoriaId,
  situacao = 'ATIVO',
  page = 0,
  size = 20,
  signal,
} = {}) {
  const parametros = new URLSearchParams({ situacao, page: String(page), size: String(size) })
  if (q) {
    parametros.set('q', q)
  }
  if (tipo) {
    parametros.set('tipo', tipo)
  }
  if (categoriaId) {
    parametros.set('categoriaId', categoriaId)
  }
  return request(`/itens-catalogo?${parametros}`, { signal })
}

export function obterItemCatalogo(id, { signal } = {}) {
  return request(caminho(id), { signal })
}

export function cadastrarItemCatalogo(dados) {
  return request('/itens-catalogo', { method: 'POST', body: dados })
}

export function atualizarItemCatalogo(id, dados) {
  return request(caminho(id), { method: 'PUT', body: dados })
}

export function alterarSituacaoDoItem(id, { ativo, versao }) {
  return request(`${caminho(id)}/situacao`, { method: 'PATCH', body: { ativo, versao } })
}

export function excluirItemCatalogo(id) {
  return request(caminho(id), { method: 'DELETE' })
}
