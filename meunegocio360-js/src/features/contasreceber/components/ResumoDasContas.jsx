import Button from 'react-bootstrap/Button'
import Col from 'react-bootstrap/Col'
import Row from 'react-bootstrap/Row'
import { formatarDecimalDaApi } from '../../../shared/lib/money'
import { STATUS_CONTA } from '../contas'
import { IconeDaSituacao } from './IconeDaSituacao'

const CARTOES = Object.freeze([
  { status: STATUS_CONTA.ABERTA, rotulo: 'A vencer', icone: 'relogio' },
  { status: STATUS_CONTA.VENCIDA, rotulo: 'Vencidas', icone: 'alerta' },
  { status: STATUS_CONTA.PAGA, rotulo: 'Pagas', icone: 'check' },
  { status: STATUS_CONTA.CANCELADA, rotulo: 'Canceladas', icone: 'cancelar' },
])

const rotuloDeQuantidade = (n) => (n === 1 ? '1 conta' : `${n} contas`)

/**
 * Cartões de resumo por situação (RF-FE-008), vindos de GET /contas-receber/resumo. Cada cartão é
 * um botão que aplica o filtro de situação (`aria-pressed` no ativo); o nome acessível é o próprio
 * texto visível, com valor e quantidade. O de "Vencidas" se destaca por ícone e texto, além da cor.
 */
export function ResumoDasContas({ consulta, situacao, aoEscolher }) {
  if (consulta.isError) {
    return (
      <div role="alert" className="alert alert-warning d-flex flex-wrap align-items-center gap-3">
        <span>Não foi possível carregar o resumo.</span>
        <Button variant="outline-dark" size="sm" onClick={() => consulta.refetch()}>
          Tentar novamente
        </Button>
      </div>
    )
  }
  const resumo = consulta.data
  return (
    <Row as="ul" className="list-unstyled g-3 mb-4" aria-busy={consulta.isFetching}>
      {CARTOES.map(({ status, rotulo, icone }) => {
        const ativo = situacao === status
        const vencidas = status === STATUS_CONTA.VENCIDA
        const total = resumo?.[status]
        return (
          <Col as="li" key={status} xs={6} lg={3}>
            <Button
              type="button"
              variant={ativo ? 'dark' : vencidas ? 'outline-danger' : 'outline-dark'}
              className="w-100 h-100 text-start d-block p-3"
              aria-pressed={ativo}
              onClick={() => aoEscolher(ativo ? 'EM_ABERTO' : status)}
            >
              <span className="d-flex align-items-center fw-semibold">
                <IconeDaSituacao nome={icone} />
                {rotulo}
              </span>
              <span className="d-block fs-5">
                {total ? formatarDecimalDaApi(total.total) : 'Carregando…'}
              </span>
              {total && (
                <span className="d-block small">{rotuloDeQuantidade(total.quantidade)}</span>
              )}
            </Button>
          </Col>
        )
      })}
    </Row>
  )
}
