import Button from 'react-bootstrap/Button'
import { Link } from 'react-router'

/**
 * Ações de uma linha de cadastro: Editar (link para `rota/id` ou, com `aoEditar`, um botão, ex.:
 * "Renomear" em modal), Inativar ou Reativar e Excluir. O nome do registro vai no rótulo acessível
 * de cada ação, para que o leitor de tela diga "Excluir Mouse sem fio", e não só "Excluir".
 */
export function AcoesDoRegistro({
  registro,
  rota,
  aoEditar,
  rotuloEditar = 'Editar',
  ocupado,
  aoInativar,
  aoReativar,
  aoExcluir,
}) {
  return (
    <div className="d-flex flex-wrap gap-2">
      {aoEditar ? (
        <Button
          variant="outline-dark"
          onClick={() => aoEditar(registro)}
          disabled={ocupado}
          aria-label={`${rotuloEditar} ${registro.nome}`}
        >
          {rotuloEditar}
        </Button>
      ) : (
        <Link
          to={`${rota}/${registro.id}`}
          className="btn btn-outline-dark"
          aria-label={`${rotuloEditar} ${registro.nome}`}
        >
          {rotuloEditar}
        </Link>
      )}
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
