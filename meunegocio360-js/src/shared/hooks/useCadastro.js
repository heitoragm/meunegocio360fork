import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

// Consultas e mutações de um cadastro (clientes, fornecedores...) pelo TanStack Query (RNF-FE-04).
// O `recurso` traz a chave do cache e as funções da camada de API da feature (RNF-FE-03):
// { chave, api: { listar, obter, cadastrar, atualizar, alterarSituacao, excluir } }.

export const SITUACAO = Object.freeze({ ATIVO: 'ATIVO', INATIVO: 'INATIVO', TODOS: 'TODOS' })

/**
 * Busca por nome ou documento, paginada no servidor. É a MESMA busca da lista e do seletor do
 * recurso. O termo já chega com debounce; o `signal` cancela a requisição anterior, então um
 * resultado atrasado nunca sobrescreve o mais novo.
 */
export function useBuscaDeCadastro(
  recurso,
  { q = '', situacao = SITUACAO.ATIVO, page = 0, size = 20 },
  { enabled = true } = {},
) {
  const termo = q.trim()
  return useQuery({
    queryKey: [recurso.chave, 'lista', { q: termo, situacao, page, size }],
    queryFn: ({ signal }) => recurso.api.listar({ q: termo, situacao, page, size, signal }),
    placeholderData: keepPreviousData,
    enabled,
    retry: false,
  })
}

export function useRegistroDoCadastro(recurso, id) {
  return useQuery({
    queryKey: [recurso.chave, 'detalhe', id],
    queryFn: ({ signal }) => recurso.api.obter(id, { signal }),
    retry: false,
  })
}

/** Toda mutação bem-sucedida invalida o cache do recurso: a lista se atualiza sem recarregar. */
function useMutacaoDoCadastro(recurso, mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [recurso.chave] }),
  })
}

export function useCadastrarRegistro(recurso) {
  return useMutacaoDoCadastro(recurso, (dados) => recurso.api.cadastrar(dados))
}

export function useAtualizarRegistro(recurso) {
  return useMutacaoDoCadastro(recurso, ({ id, dados }) => recurso.api.atualizar(id, dados))
}

export function useAlterarSituacaoDoRegistro(recurso) {
  return useMutacaoDoCadastro(recurso, ({ id, ativo, versao }) =>
    recurso.api.alterarSituacao(id, { ativo, versao }),
  )
}

export function useExcluirRegistro(recurso) {
  return useMutacaoDoCadastro(recurso, ({ id }) => recurso.api.excluir(id))
}

/** Depois de um 404 (registro já excluído), a lista precisa ser atualizada mesmo sem sucesso. */
export function useAtualizarListaDoCadastro(recurso) {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: [recurso.chave] })
}
