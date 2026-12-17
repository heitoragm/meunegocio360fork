// API pública da feature de contas a receber (RNF-FE-01). O fluxo de caixa (RF-FE-010) linka para
// /contas-receber/:id e o dashboard (RF-FE-011), para a lista filtrada por situação.
import { lazy } from 'react'

export const ContasReceberPage = lazy(() => import('./pages/ContasReceberPage'))
export const NovaContaPage = lazy(() => import('./pages/NovaContaPage'))
export const ContaPage = lazy(() => import('./pages/ContaPage'))
