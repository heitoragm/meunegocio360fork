import Button from 'react-bootstrap/Button'
import { Link } from 'react-router'
import { ACAO, emAberto, ehDeVenda, STATUS_CONTA } from '../contas'

/**
 * Ações permitidas pela situação e pela origem (RF-FE-008): em aberto, baixa, edição e (só conta
 * manual) cancelamento; paga, estorno; cancelada, nenhuma. Conta de venda só é cancelada pela
 * venda. Na lista, "Editar" é um link para o formulário; no detalhe, `aoEditar` o abre ali mesmo.
 * Quem decide de verdade é o servidor (RNF-020).
 */
export function AcoesDaConta({ conta, aoAcionar, aoEditar }) {
  const nome = conta.descricao
  if (emAberto(conta)) {
    return (
      <div className="d-flex flex-wrap gap-2 align-items-center">
        <Button
          variant="primary"
          onClick={() => aoAcionar(ACAO.BAIXA, conta)}
          aria-label={`Dar baixa: ${nome}`}
        >
          Dar baixa
        </Button>
        {aoEditar ? (
          <Button variant="outline-dark" onClick={aoEditar} aria-label={`Editar: ${nome}`}>
            Editar
          </Button>
        ) : (
          <Link
            to={`/contas-receber/${conta.id}`}
            state={{ editar: true }}
            className="btn btn-outline-dark"
            aria-label={`Editar: ${nome}`}
          >
            Editar
          </Link>
        )}
        {ehDeVenda(conta) ? (
          <span className="small">Para cancelar, cancele a venda {conta.venda?.numero}</span>
        ) : (
          <Button
            variant="outline-danger"
            onClick={() => aoAcionar(ACAO.CANCELAMENTO, conta)}
            aria-label={`Cancelar: ${nome}`}
          >
            Cancelar
          </Button>
        )}
      </div>
    )
  }
  if (conta.status === STATUS_CONTA.PAGA) {
    return (
      <Button
        variant="outline-dark"
        onClick={() => aoAcionar(ACAO.ESTORNO, conta)}
        aria-label={`Estornar baixa: ${nome}`}
      >
        Estornar baixa
      </Button>
    )
  }
  return null
}
