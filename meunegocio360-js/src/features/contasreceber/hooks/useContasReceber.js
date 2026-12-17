import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  atualizarConta,
  baixarConta,
  cancelarConta,
  estornarBaixa,
  lancarConta,
  listarContas,
  obterConta,
  resumirContas,
} from '../api/contasReceberApi'

// Consultas e mutações de contas a receber pelo TanStack Query (RNF-FE-04). Sem atualização
// otimista: a conta devolvida pelo servidor vai ao cache do detalhe e lista e resumo são
// invalidados, para tudo refletir o que o servidor decidiu.

const CHAVE = 'contas-receber'

export function useBuscaDeContas(parametros, { enabled = true } = {}) {
  return useQuery({
    queryKey: [CHAVE, 'lista', parametros],
    queryFn: ({ signal }) => listarContas({ ...parametros, signal }),
    placeholderData: keepPreviousData,
    enabled,
    retry: false,
  })
}

/** Resumo por situação, com os mesmos filtros da lista, exceto a situação e a página. */
export function useResumoDeContas(filtros, { enabled = true } = {}) {
  return useQuery({
    queryKey: [CHAVE, 'resumo', filtros],
    queryFn: ({ signal }) => resumirContas({ ...filtros, signal }),
    placeholderData: keepPreviousData,
    enabled,
    retry: false,
  })
}

export function useConta(id) {
  return useQuery({
    queryKey: [CHAVE, 'detalhe', id],
    queryFn: ({ signal }) => obterConta(id, { signal }),
    retry: false,
  })
}

function useMutacaoDeConta(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: (conta) => {
      if (conta) {
        queryClient.setQueryData([CHAVE, 'detalhe', conta.id], conta)
      }
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: [CHAVE, 'lista'] }),
        queryClient.invalidateQueries({ queryKey: [CHAVE, 'resumo'] }),
      ])
    },
  })
}

export const useLancarConta = () => useMutacaoDeConta((dados) => lancarConta(dados))

export const useAtualizarConta = () =>
  useMutacaoDeConta(({ id, dados }) => atualizarConta(id, dados))

export const useBaixarConta = () => useMutacaoDeConta(({ id, ...dados }) => baixarConta(id, dados))

export const useEstornarBaixa = () =>
  useMutacaoDeConta(({ id, ...dados }) => estornarBaixa(id, dados))

export const useCancelarConta = () =>
  useMutacaoDeConta(({ id, ...dados }) => cancelarConta(id, dados))
