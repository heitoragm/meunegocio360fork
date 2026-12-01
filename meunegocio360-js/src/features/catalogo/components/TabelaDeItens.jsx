import Card from 'react-bootstrap/Card'
import Table from 'react-bootstrap/Table'
import { formatarMoeda } from '../../../shared/lib/moeda'
import { StatusBadge } from '../../../shared/ui/StatusBadge'
import { AcoesDoRegistro } from '../../../shared/ui/cadastro/AcoesDoRegistro'
import { TipoBadge } from './TipoBadge'

/**
 * Itens da página atual do catálogo (RF-FE-005): código, nome, tipo, categoria, unidade, preço e
 * situação. Não há coluna de estoque mínimo (fora do escopo). A partir de `md`, tabela; no celular,
 * cartões, sem rolagem horizontal da página (RNF-FE-26).
 */
export function TabelaDeItens({ recurso, registros, ocupado, aoInativar, aoReativar, aoExcluir }) {
  const acoes = { rota: recurso.rota, ocupado, aoInativar, aoReativar, aoExcluir }
  return (
    <>
      <Table responsive hover className="d-none d-md-table align-middle mb-0">
        <caption className="visually-hidden">{recurso.textos.titulo}</caption>
        <thead>
          <tr>
            <th scope="col">Código</th>
            <th scope="col">Nome</th>
            <th scope="col">Tipo</th>
            <th scope="col">Categoria</th>
            <th scope="col">Unidade</th>
            <th scope="col" className="text-end">
              Preço
            </th>
            <th scope="col">Situação</th>
            <th scope="col">Ações</th>
          </tr>
        </thead>
        <tbody>
          {registros.map((item) => (
            <tr key={item.id}>
              <td className="text-break">{item.codigo || '—'}</td>
              <th scope="row" className="fw-semibold">
                {item.nome}
              </th>
              <td>
                <TipoBadge tipo={item.tipo} />
              </td>
              <td>{item.categoria?.nome ?? '—'}</td>
              <td>{item.unidade}</td>
              <td className="text-end text-nowrap">{formatarMoeda(item.preco)}</td>
              <td>
                <StatusBadge ativo={item.ativo} />
              </td>
              <td>
                <AcoesDoRegistro registro={item} {...acoes} />
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <ul className="list-unstyled d-md-none mb-0" aria-label={recurso.textos.titulo}>
        {registros.map((item) => (
          <li key={item.id} className="mb-3">
            <Card>
              <Card.Body>
                <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                  <h2 className="h5 mb-0 text-break">{item.nome}</h2>
                  <div className="d-flex flex-wrap justify-content-end gap-1">
                    <TipoBadge tipo={item.tipo} />
                    <StatusBadge ativo={item.ativo} />
                  </div>
                </div>
                <dl className="mb-3">
                  <dt className="small">Código</dt>
                  <dd className="text-break">{item.codigo || '—'}</dd>
                  <dt className="small">Categoria</dt>
                  <dd>{item.categoria?.nome ?? '—'}</dd>
                  <dt className="small">Unidade</dt>
                  <dd>{item.unidade}</dd>
                  <dt className="small">Preço</dt>
                  <dd className="mb-0">{formatarMoeda(item.preco)}</dd>
                </dl>
                <AcoesDoRegistro registro={item} {...acoes} />
              </Card.Body>
            </Card>
          </li>
        ))}
      </ul>
    </>
  )
}
