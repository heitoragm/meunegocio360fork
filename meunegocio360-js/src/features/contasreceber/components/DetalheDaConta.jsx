import Alert from 'react-bootstrap/Alert'
import { Link } from 'react-router'
import { formatarData, formatarDataHora } from '../../../shared/lib/datas'
import { formatarDocumento } from '../../../shared/lib/documento'
import { formatarDecimalDaApi } from '../../../shared/lib/money'
import { useEmpresa } from '../../empresa'
import { STATUS_CONTA } from '../contas'
import { AcoesDaConta } from './AcoesDaConta'
import { OrigemDaConta } from './OrigemDaConta'
import { StatusDaContaBadge } from './StatusDaContaBadge'

const ROTULO_ACAO = Object.freeze({
  CONTA_RECEBER_CRIADA: 'Criada',
  CONTA_RECEBER_BAIXADA: 'Baixa registrada',
  CONTA_RECEBER_ESTORNADA: 'Baixa estornada',
  CONTA_RECEBER_CANCELADA: 'Cancelada',
})

/** Conta a receber, somente leitura (RF-FE-008, "Detalhe"): dados, venda de origem, ações e histórico. */
export function DetalheDaConta({ conta, aoAcionar, aoEditar }) {
  const { empresa } = useEmpresa()
  const fuso = empresa?.fusoHorario
  const cancelada = conta.status === STATUS_CONTA.CANCELADA

  return (
    <>
      <title>{`${conta.descricao} · MeuNegócio360`}</title>
      <h1 className="d-flex flex-wrap align-items-center gap-3">
        <span className="text-break">{conta.descricao}</span>
        <StatusDaContaBadge conta={conta} />
      </h1>

      {cancelada && (
        <Alert variant="warning" role="status">
          Conta cancelada em {formatarDataHora(conta.canceladaEm, fuso)}
          {conta.canceladaPor ? ` por ${conta.canceladaPor.nome}` : ''}. Motivo:{' '}
          {conta.motivoCancelamento}.
        </Alert>
      )}

      <dl className="row mt-4">
        <dt className="col-sm-3">Cliente</dt>
        <dd className="col-sm-9">
          {conta.cliente.nome}
          {conta.cliente.documento && (
            <span className="d-block small">
              {formatarDocumento(undefined, conta.cliente.documento)}
            </span>
          )}
        </dd>
        <dt className="col-sm-3">Valor</dt>
        <dd className="col-sm-9">
          <span className={cancelada ? 'mn-valor-cancelado' : undefined}>
            {formatarDecimalDaApi(conta.valor)}
          </span>
        </dd>
        <dt className="col-sm-3">Vencimento</dt>
        <dd className="col-sm-9">{formatarData(conta.vencimento)}</dd>
        {conta.dataPagamento && (
          <>
            <dt className="col-sm-3">Pagamento</dt>
            <dd className="col-sm-9">{formatarData(conta.dataPagamento)}</dd>
          </>
        )}
        <dt className="col-sm-3">Origem</dt>
        <dd className="col-sm-9">
          {conta.venda ? <OrigemDaConta conta={conta} /> : 'Lançamento manual'}
          {conta.parcela && (
            <span className="d-block small">
              parcela {conta.parcela.numero}/{conta.parcela.total}
            </span>
          )}
        </dd>
      </dl>

      <div className="mt-4">
        <AcoesDaConta conta={conta} aoAcionar={aoAcionar} aoEditar={aoEditar} />
      </div>

      <h2 className="h4 mt-4">Histórico</h2>
      {conta.historico.length === 0 ? (
        <p>Nenhum registro no histórico.</p>
      ) : (
        <ul className="list-unstyled">
          {conta.historico.map((evento) => (
            <li key={`${evento.acao}-${evento.ocorridoEm}`} className="mb-1">
              {ROTULO_ACAO[evento.acao] ?? evento.acao} por {evento.usuario} em{' '}
              {formatarDataHora(evento.ocorridoEm, fuso)}
              {evento.detalhe ? `: ${evento.detalhe}` : ''}
            </li>
          ))}
        </ul>
      )}

      <div className="d-flex flex-wrap gap-2 mt-4">
        <Link to="/contas-receber" className="btn btn-outline-dark">
          Voltar para as contas
        </Link>
      </div>
    </>
  )
}
