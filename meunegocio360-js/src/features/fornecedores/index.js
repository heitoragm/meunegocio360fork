// API pública da feature de fornecedores (RNF-FE-01). Telas futuras (compras, contas a pagar)
// usam o FornecedorSelect daqui, nunca uma busca própria.
import { lazy } from 'react'

export { FornecedorSelect } from './components/FornecedorSelect'
export { useBuscaFornecedores } from './hooks/useBuscaFornecedores'

export const FornecedoresPage = lazy(() => import('./pages/FornecedoresPage'))
export const NovoFornecedorPage = lazy(() => import('./pages/NovoFornecedorPage'))
export const EditarFornecedorPage = lazy(() => import('./pages/EditarFornecedorPage'))

/** Só em desenvolvimento: no build de produção a página nem entra no pacote. */
export const FornecedorSelectDevPage = import.meta.env.DEV
  ? lazy(() => import('./pages/FornecedorSelectDevPage'))
  : null
