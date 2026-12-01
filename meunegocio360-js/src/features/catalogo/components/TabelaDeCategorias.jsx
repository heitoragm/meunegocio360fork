import Card from 'react-bootstrap/Card'
import Table from 'react-bootstrap/Table'
import { StatusBadge } from '../../../shared/ui/StatusBadge'
import { AcoesDoRegistro } from '../../../shared/ui/cadastro/AcoesDoRegistro'

/**
 * Categorias da página atual (RF-FE-005, gestão mínima): nome e situação, com Renomear (em modal),
 * Inativar ou Reativar e Excluir. Tabela a partir de `md`; cartões no celular.
 */
export function TabelaDeCategorias({
  recurso,
  registros,
  ocupado,
  aoRenomear,
  aoInativar,
  aoReativar,
  aoExcluir,
}) {
  const acoes = {
    aoEditar: aoRenomear,
    rotuloEditar: 'Renomear',
    ocupado,
    aoInativar,
    aoReativar,
    aoExcluir,
  }
  return (
    <>
      <Table responsive hover className="d-none d-md-table align-middle mb-0">
        <caption className="visually-hidden">{recurso.textos.titulo}</caption>
        <thead>
          <tr>
            <th scope="col">Nome</th>
            <th scope="col">Situação</th>
            <th scope="col">Ações</th>
          </tr>
        </thead>
        <tbody>
          {registros.map((categoria) => (
            <tr key={categoria.id}>
              <th scope="row" className="fw-semibold">
                {categoria.nome}
              </th>
              <td>
                <StatusBadge ativo={categoria.ativo} />
              </td>
              <td>
                <AcoesDoRegistro registro={categoria} {...acoes} />
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <ul className="list-unstyled d-md-none mb-0" aria-label={recurso.textos.titulo}>
        {registros.map((categoria) => (
          <li key={categoria.id} className="mb-3">
            <Card>
              <Card.Body>
                <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                  <h2 className="h5 mb-0 text-break">{categoria.nome}</h2>
                  <StatusBadge ativo={categoria.ativo} />
                </div>
                <AcoesDoRegistro registro={categoria} {...acoes} />
              </Card.Body>
            </Card>
          </li>
        ))}
      </ul>
    </>
  )
}
