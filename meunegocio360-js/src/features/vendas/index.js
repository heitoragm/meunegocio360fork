// API pública da feature de vendas (RNF-FE-01). O RF-FE-008 (contas a receber) linka para a venda
// de origem por /vendas/:id; o dashboard (RF-FE-011) linka para a lista filtrada.
import { lazy } from 'react'

export const VendasPage = lazy(() => import('./pages/VendasPage'))
export const NovaVendaPage = lazy(() => import('./pages/NovaVendaPage'))
export const VendaPage = lazy(() => import('./pages/VendaPage'))
