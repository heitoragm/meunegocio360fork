import { SITUACAO, useBuscaDeCadastro } from '../../../shared/hooks/useCadastro'
import { RECURSO_CATEGORIAS } from '../recurso'

/** O backend aceita até 100 por página (RNF-054); basta para o cadastro mínimo de categorias. */
const LIMITE_DE_CATEGORIAS = 100

/**
 * Categorias ativas para o filtro da lista e o campo do formulário. Fica no cache do recurso
 * `categorias`: criar, renomear, inativar ou excluir uma categoria invalida esta consulta, então o
 * filtro e o formulário nunca mostram uma lista antiga.
 */
export function useCategoriasAtivas() {
  return useBuscaDeCadastro(RECURSO_CATEGORIAS, {
    situacao: SITUACAO.ATIVO,
    page: 0,
    size: LIMITE_DE_CATEGORIAS,
  })
}
