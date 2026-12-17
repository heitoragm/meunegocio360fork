import Card from 'react-bootstrap/Card'
import Table from 'react-bootstrap/Table'
import { Link } from 'react-router'
import { formatarData } from '../../../shared/lib/datas'
import { formatarDecimalDaApi } from '../../../shared/lib/money'
import { STATUS_CONTA } from '../contas'
import { AcoesDaConta } from './AcoesDaConta'
import { OrigemDaConta } from './OrigemDaConta'
import { StatusDaContaBadge } from './StatusDaContaBadge'

function Descricao({ conta }) {
  return (
    <>
      <Link to={`/contas-receber/${conta.id}`}>{conta.descricao}</Link>
      {conta.parcela && (
        <span className="d-block small">
          parcela {conta.parcela.numero}/{conta.parcela.total}
        </span>
      )}
      {conta.venda && (
        <span className="d-block small">
          <OrigemDaConta conta={conta} />
        </span>
      )}
    </>
  )
}

function Valor({ conta }) {
  return (
    <span className={conta.status === STATUS_CONTA.CANCELADA ? 'mn-valor-cancelado' : undefined}>
      {formatarDecimalDaApi(conta.valor)}
    </span>
  )
}

/**
 * Contas da página atual (RF-FE-008). A partir de `md`, tabela com cabeçalhos associados; no
 * celular, lista de cartões, sem rolagem horizontal da página.
 */
export function TabelaDeContas({ contas, aoAcionar }) {
  return (
    <>
      <Table responsive hover className="d-none d-md-table align-middle mb-0">
        <caption className="visually-hidden">Contas a receber</caption>
        <thead>
          <tr>
            <th scope="col">Vencimento</th>
            <th scope="col">Cliente</th>
            <th scope="col">Descrição</th>
            <th scope="col" className="text-end">
              Valor
            </th>
            <th scope="col">Situação</th>
            <th scope="col">Ações</th>
          </tr>
        </thead>
        <tbody>
          {contas.map((conta) => (
            <tr key={conta.id}>
              <td>{formatarData(conta.vencimento)}</td>
              <td>{conta.cliente.nome}</td>
              <td>
                <Descricao conta={conta} />
              </td>
              <td className="text-end">
                <Valor conta={conta} />
              </td>
              <td>
                <StatusDaContaBadge conta={conta} />
              </td>
              <td>
                <AcoesDaConta conta={conta} aoAcionar={aoAcionar} />
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <ul className="list-unstyled d-md-none mb-0">
        {contas.map((conta) => (
          <li key={conta.id} className="mb-3">
            <Card>
              <Card.Body>
                <Card.Title as="h2" className="h5">
                  <Descricao conta={conta} />
                </Card.Title>
                <p className="mb-1">{conta.cliente.nome}</p>
                <p className="mb-1 small">Vencimento: {formatarData(conta.vencimento)}</p>
                <p className="fw-semibold mb-2">
                  <Valor conta={conta} />
                </p>
                <p className="mb-3">
                  <StatusDaContaBadge conta={conta} />
                </p>
                <AcoesDaConta conta={conta} aoAcionar={aoAcionar} />
              </Card.Body>
            </Card>
          </li>
        ))}
      </ul>
    </>
  )
}
