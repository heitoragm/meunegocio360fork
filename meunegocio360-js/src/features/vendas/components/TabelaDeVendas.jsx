import Card from 'react-bootstrap/Card'
import Table from 'react-bootstrap/Table'
import { Link } from 'react-router'
import { formatarData } from '../../../shared/lib/datas'
import { formatarDecimalDaApi } from '../../../shared/lib/money'
import { STATUS_VENDA } from '../vendas'
import { StatusDaVendaBadge } from './StatusDaVendaBadge'

const numeroDa = (venda) => venda.numero ?? '—'
const rotuloDaAcao = (venda) =>
  venda.numero ? `Abrir venda nº ${venda.numero}` : `Abrir rascunho de ${venda.cliente.nome}`

function Valor({ venda }) {
  return (
    <span className={venda.status === STATUS_VENDA.CANCELADA ? 'mn-valor-cancelado' : undefined}>
      {formatarDecimalDaApi(venda.total)}
    </span>
  )
}

/**
 * Vendas da página atual (RF-FE-007). A partir de `md`, tabela com cabeçalhos associados; no
 * celular, lista de cartões, sem rolagem horizontal da página. Venda cancelada aparece com o
 * valor riscado E com o texto "Cancelada" (RNF-060); no rascunho o número é "—".
 */
export function TabelaDeVendas({ vendas }) {
  return (
    <>
      <Table responsive hover className="d-none d-md-table align-middle mb-0">
        <caption className="visually-hidden">Vendas</caption>
        <thead>
          <tr>
            <th scope="col">Nº</th>
            <th scope="col">Data</th>
            <th scope="col">Cliente</th>
            <th scope="col" className="text-end">
              Total
            </th>
            <th scope="col">Status</th>
            <th scope="col">Ação</th>
          </tr>
        </thead>
        <tbody>
          {vendas.map((venda) => (
            <tr key={venda.id}>
              <th scope="row">{numeroDa(venda)}</th>
              <td>{formatarData(venda.dataVenda)}</td>
              <td>{venda.cliente.nome}</td>
              <td className="text-end">
                <Valor venda={venda} />
              </td>
              <td>
                <StatusDaVendaBadge status={venda.status} />
              </td>
              <td>
                <Link
                  to={`/vendas/${venda.id}`}
                  className="btn btn-outline-dark"
                  aria-label={rotuloDaAcao(venda)}
                >
                  Abrir
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <ul className="list-unstyled d-md-none mb-0">
        {vendas.map((venda) => (
          <li key={venda.id} className="mb-3">
            <Card>
              <Card.Body>
                <Card.Title as="h2" className="h5 d-flex justify-content-between gap-2">
                  <span>Nº {numeroDa(venda)}</span>
                  <StatusDaVendaBadge status={venda.status} />
                </Card.Title>
                <p className="mb-1">{venda.cliente.nome}</p>
                <p className="mb-1 small">{formatarData(venda.dataVenda)}</p>
                <p className="fw-semibold">
                  <Valor venda={venda} />
                </p>
                <Link
                  to={`/vendas/${venda.id}`}
                  className="btn btn-outline-dark"
                  aria-label={rotuloDaAcao(venda)}
                >
                  Abrir
                </Link>
              </Card.Body>
            </Card>
          </li>
        ))}
      </ul>
    </>
  )
}
