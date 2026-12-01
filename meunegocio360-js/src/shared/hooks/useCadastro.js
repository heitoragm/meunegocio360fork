import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

// Consultas e mutações de um cadastro (clientes, fornecedores...) pelo TanStack Query (RNF-FE-04).
// O `recurso` traz a chave do cache e as funções da camada de API da feature (RNF-FE-03):
// { chave, chavesRelacionadas?, api: { listar, obter, cadastrar, atualizar, alterarSituacao, excluir } }.

export const SITUACAO = Object.freeze({ ATIVO: 'ATIVO', INATIVO: 'INATIVO', TODOS: 'TODOS' })

/**
 * Busca paginada no servidor. É a MESMA busca da lista e do seletor do recurso. O termo já chega
 * com debounce; o `signal` cancela a requisição anterior, então um resultado atrasado nunca
 * sobrescreve o mais novo. Filtros próprios do recurso (ex.: `tipo`, `categoriaId` do catálogo)
 * vão junto à API; os vazios são omitidos.
 */
export function useBuscaDeCadastro(
  recurso,
  { q = '', situacao = SITUACAO.ATIVO, page = 0, size = 20, ...outros },
  { enabled = true } = {},
) {
  const termo = q.trim()
  const filtros = Object.fromEntries(
    Object.entries(outros).filter(([, valor]) => valor != null && valor !== ''),
  )
  return useQuery({
    queryKey: [recurso.chave, 'lista', { q: termo, situacao, page, size, ...filtros }],
    queryFn: ({ signal }) =>
      recurso.api.listar({ q: termo, situacao, page, size, ...filtros, signal }),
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

/**
 * Toda mutação bem-sucedida invalida o cache do recurso e dos recursos que exibem dados dele
 * (`chavesRelacionadas`, ex.: renomear uma categoria muda a lista de itens): tudo se atualiza sem
 * recarregar a página.
 */
function useMutacaoDoCadastro(recurso, mutationFn) {
  const atualizar = useAtualizarListaDoCadastro(recurso)
  return useMutation({ mutationFn, onSuccess: atualizar })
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

/**
 * Invalida o cache do recurso (e dos relacionados). Usado também sem sucesso: depois de um 404
 * (registro já excluído) ou de uma categoria recusada, a lista precisa ser buscada de novo.
 */
export function useAtualizarListaDoCadastro(recurso) {
  const queryClient = useQueryClient()
  return () =>
    Promise.all(
      [recurso.chave, ...(recurso.chavesRelacionadas ?? [])].map((chave) =>
        queryClient.invalidateQueries({ queryKey: [chave] }),
      ),
    )
}
