import { ROTULO_STATUS_VENDA, STATUS_VENDA } from '../vendas'

const CLASSE = Object.freeze({
  [STATUS_VENDA.RASCUNHO]: 'text-bg-light border border-dark',
  [STATUS_VENDA.CONFIRMADA]: 'text-bg-success',
  [STATUS_VENDA.CANCELADA]: 'text-bg-dark',
})

/** Selo da situação da venda: o texto diz o status e a cor só reforça (RNF-060). */
export function StatusDaVendaBadge({ status }) {
  return <span className={`badge ${CLASSE[status]}`}>{ROTULO_STATUS_VENDA[status]}</span>
}
