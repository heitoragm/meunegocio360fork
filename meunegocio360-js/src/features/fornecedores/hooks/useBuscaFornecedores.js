import { useBuscaDeCadastro } from '../../../shared/hooks/useCadastro'
import { RECURSO_FORNECEDORES } from '../recurso'

/**
 * Busca de fornecedores por nome ou documento, paginada no servidor (RF-FE-004). É a mesma busca
 * da lista e do FornecedorSelect; telas futuras a obtêm pela API pública da feature.
 */
export function useBuscaFornecedores(params, opcoes) {
  return useBuscaDeCadastro(RECURSO_FORNECEDORES, params, opcoes)
}
