import { request } from '../../../shared/lib/http'

// Categorias do catálogo (contrato do RF-BE-005, RN-06): cadastro mínimo, só com o nome.

const caminho = (id) => `/categorias/${encodeURIComponent(id)}`

/** Página de categorias; `q` busca pelo nome, sem distinguir maiúsculas e acentos. */
export function listarCategorias({ q = '', situacao = 'ATIVO', page = 0, size = 20, signal } = {}) {
  const parametros = new URLSearchParams({ situacao, page: String(page), size: String(size) })
  if (q) {
    parametros.set('q', q)
  }
  return request(`/categorias?${parametros}`, { signal })
}

export function obterCategoria(id, { signal } = {}) {
  return request(caminho(id), { signal })
}

export function cadastrarCategoria({ nome }) {
  return request('/categorias', { method: 'POST', body: { nome } })
}

/** Renomeia; exige a `versao` lida (RNF-BE-28). */
export function renomearCategoria(id, { nome, versao }) {
  return request(caminho(id), { method: 'PUT', body: { nome, versao } })
}

export function alterarSituacaoDaCategoria(id, { ativo, versao }) {
  return request(`${caminho(id)}/situacao`, { method: 'PATCH', body: { ativo, versao } })
}

export function excluirCategoria(id) {
  return request(caminho(id), { method: 'DELETE' })
}
