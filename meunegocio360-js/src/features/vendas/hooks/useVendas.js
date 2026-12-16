import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  atualizarVenda,
  cancelarVenda,
  confirmarVenda,
  criarVenda,
  excluirVenda,
  listarVendas,
  obterVenda,
} from '../api/vendasApi'

// Consultas e mutações de vendas pelo TanStack Query (RNF-FE-04). A venda devolvida por uma
// mutação vai direto ao cache do detalhe: a tela passa a exibir o que o servidor calculou.

const CHAVE = 'vendas'

export function useBuscaDeVendas(parametros, { enabled = true } = {}) {
  return useQuery({
    queryKey: [CHAVE, 'lista', parametros],
    queryFn: ({ signal }) => listarVendas({ ...parametros, signal }),
    placeholderData: keepPreviousData,
    enabled,
    retry: false,
  })
}

export function useVenda(id) {
  return useQuery({
    queryKey: [CHAVE, 'detalhe', id],
    queryFn: ({ signal }) => obterVenda(id, { signal }),
    retry: false,
  })
}

function useMutacaoDeVenda(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: (venda) => {
      if (venda) {
        queryClient.setQueryData([CHAVE, 'detalhe', venda.id], venda)
      }
      return queryClient.invalidateQueries({ queryKey: [CHAVE, 'lista'] })
    },
  })
}

export const useCriarVenda = () => useMutacaoDeVenda((dados) => criarVenda(dados))

export const useAtualizarVenda = () =>
  useMutacaoDeVenda(({ id, dados }) => atualizarVenda(id, dados))

export const useConfirmarVenda = () =>
  useMutacaoDeVenda(({ id, ...dados }) => confirmarVenda(id, dados))

export const useCancelarVenda = () =>
  useMutacaoDeVenda(({ id, ...dados }) => cancelarVenda(id, dados))

export function useExcluirVenda() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id }) => excluirVenda(id),
    onSuccess: (_, { id }) => {
      queryClient.removeQueries({ queryKey: [CHAVE, 'detalhe', id] })
      return queryClient.invalidateQueries({ queryKey: [CHAVE, 'lista'] })
    },
  })
}
