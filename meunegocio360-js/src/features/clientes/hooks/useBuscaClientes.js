import { useBuscaDeCadastro } from '../../../shared/hooks/useCadastro'
import { RECURSO_CLIENTES } from '../recurso'

export { SITUACAO } from '../../../shared/hooks/useCadastro'

/**
 * Busca de clientes por nome ou documento, paginada no servidor (RF-FE-003). É a mesma busca da
 * lista e do ClienteSelect; telas futuras a obtêm pela API pública da feature.
 */
export function useBuscaClientes(params, opcoes) {
  return useBuscaDeCadastro(RECURSO_CLIENTES, params, opcoes)
}
