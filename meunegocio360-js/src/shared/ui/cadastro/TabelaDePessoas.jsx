import Button from 'react-bootstrap/Button'
import Card from 'react-bootstrap/Card'
import Table from 'react-bootstrap/Table'
import { Link } from 'react-router'
import { formatarDocumento } from '../../lib/documento'
import { formatarTelefone } from '../../lib/telefone'
import { StatusBadge } from '../StatusBadge'

/**
 * Registros de pessoa da página atual (clientes, fornecedores). A partir de `md`, tabela com
 * legenda e cabeçalhos associados; no celular, lista de cartões, sem rolagem horizontal da página
 * (RNF-FE-26).
 */
export function TabelaDePessoas({
  recurso,
  registros,
  ocupado,
  aoInativar,
  aoReativar,
  aoExcluir,
}) {
  const acoes = { rota: recurso.rota, ocupado, aoInativar, aoReativar, aoExcluir }
  return (
    <>
      <Table responsive hover className="d-none d-md-table align-middle mb-0">
        <caption className="visually-hidden">{recurso.textos.titulo}</caption>
        <thead>
          <tr>
            <th scope="col">Nome</th>
            <th scope="col">Documento</th>
            <th scope="col">Telefone</th>
            <th scope="col">E-mail</th>
            <th scope="col">Situação</th>
            <th scope="col">Ações</th>
          </tr>
        </thead>
        <tbody>
          {registros.map((registro) => (
            <tr key={registro.id}>
              <th scope="row" className="fw-semibold">
                {registro.nome}
              </th>
              <td className="text-nowrap">
                {formatarDocumento(registro.tipoPessoa, registro.documento)}
              </td>
              <td className="text-nowrap">{formatarTelefone(registro.telefone) || '—'}</td>
              <td className="text-break">{registro.email || '—'}</td>
              <td>
                <StatusBadge ativo={registro.ativo} />
              </td>
              <td>
                <AcoesDoRegistro registro={registro} {...acoes} />
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <ul className="list-unstyled d-md-none mb-0" aria-label={recurso.textos.titulo}>
        {registros.map((registro) => (
          <li key={registro.id} className="mb-3">
            <Card>
              <Card.Body>
                <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                  <h2 className="h5 mb-0 text-break">{registro.nome}</h2>
                  <StatusBadge ativo={registro.ativo} />
                </div>
                <dl className="mb-3">
                  <dt className="small">Documento</dt>
                  <dd>{formatarDocumento(registro.tipoPessoa, registro.documento)}</dd>
                  <dt className="small">Telefone</dt>
                  <dd>{formatarTelefone(registro.telefone) || '—'}</dd>
                  <dt className="small">E-mail</dt>
                  <dd className="text-break mb-0">{registro.email || '—'}</dd>
                </dl>
                <AcoesDoRegistro registro={registro} {...acoes} />
              </Card.Body>
            </Card>
          </li>
        ))}
      </ul>
    </>
  )
}

/** Editar, Inativar (ou Reativar) e Excluir, com o nome no rótulo acessível de cada ação. */
function AcoesDoRegistro({ registro, rota, ocupado, aoInativar, aoReativar, aoExcluir }) {
  return (
    <div className="d-flex flex-wrap gap-2">
      <Link
        to={`${rota}/${registro.id}`}
        className="btn btn-outline-dark"
        aria-label={`Editar ${registro.nome}`}
      >
        Editar
      </Link>
      {registro.ativo ? (
        <Button
          variant="outline-dark"
          onClick={() => aoInativar(registro)}
          disabled={ocupado}
          aria-label={`Inativar ${registro.nome}`}
        >
          Inativar
        </Button>
      ) : (
        <Button
          variant="outline-dark"
          onClick={() => aoReativar(registro)}
          disabled={ocupado}
          aria-label={`Reativar ${registro.nome}`}
        >
          Reativar
        </Button>
      )}
      <Button
        variant="outline-danger"
        onClick={() => aoExcluir(registro)}
        disabled={ocupado}
        aria-label={`Excluir ${registro.nome}`}
      >
        Excluir
      </Button>
    </div>
  )
}
