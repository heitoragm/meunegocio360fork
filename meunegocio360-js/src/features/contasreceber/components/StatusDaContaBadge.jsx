import { useEmpresa } from '../../empresa'
import { rotuloDaSituacao, STATUS_CONTA } from '../contas'
import { IconeDaSituacao } from './IconeDaSituacao'

const CLASSE = Object.freeze({
  [STATUS_CONTA.ABERTA]: 'text-bg-light border border-dark',
  [STATUS_CONTA.VENCIDA]: 'text-bg-danger',
  [STATUS_CONTA.PAGA]: 'text-bg-success',
  [STATUS_CONTA.CANCELADA]: 'text-bg-dark',
})

const ICONE = Object.freeze({
  [STATUS_CONTA.ABERTA]: 'relogio',
  [STATUS_CONTA.VENCIDA]: 'alerta',
  [STATUS_CONTA.PAGA]: 'check',
  [STATUS_CONTA.CANCELADA]: 'cancelar',
})

/** Selo da situação: ícone + texto ("Vencida há 3 dias"); a cor só reforça (RNF-060). */
export function StatusDaContaBadge({ conta }) {
  const { empresa } = useEmpresa()
  return (
    <span className={`badge d-inline-flex align-items-center ${CLASSE[conta.status]}`}>
      <IconeDaSituacao nome={ICONE[conta.status]} />
      {rotuloDaSituacao(conta, empresa?.fusoHorario)}
    </span>
  )
}
