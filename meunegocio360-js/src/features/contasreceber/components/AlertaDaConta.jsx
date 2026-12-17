import { Link } from 'react-router'
import { ErrorAlert } from '../../../shared/ui/ErrorAlert'

/** Alerta de erro de negócio de conta (RF-FE-008), com "Recarregar dados" e o link da empresa. */
export function AlertaDaConta({ erro, aoRecarregar }) {
  return (
    <ErrorAlert {...(erro.recarregar ? { acao: 'Recarregar dados', aoAcionar: aoRecarregar } : {})}>
      {erro.mensagem}
      {erro.linkEmpresa && (
        <>
          {' '}
          <Link to="/empresa">Ir para a empresa</Link>
        </>
      )}
    </ErrorAlert>
  )
}
