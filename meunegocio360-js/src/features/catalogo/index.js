// API pública da feature de catálogo (RNF-FE-01). Telas futuras de vendas, compras e estoque usam o
// ItemCatalogoSelect daqui, nunca uma busca própria; as de estoque, com tipo="PRODUTO".
import { lazy } from 'react'

export { ItemCatalogoSelect } from './components/ItemCatalogoSelect'

export const CatalogoPage = lazy(() => import('./pages/CatalogoPage'))
export const NovoItemPage = lazy(() => import('./pages/NovoItemPage'))
export const EditarItemPage = lazy(() => import('./pages/EditarItemPage'))
export const CategoriasPage = lazy(() => import('./pages/CategoriasPage'))

/** Só em desenvolvimento: no build de produção a página nem entra no pacote. */
export const ItemSelectDevPage = import.meta.env.DEV
  ? lazy(() => import('./pages/ItemSelectDevPage'))
  : null
