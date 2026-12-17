import { Link } from 'react-router'
import { ACCESS_PROFILES } from '../../../shared/lib/accessProfiles'
import { useAuth } from '../../auth'

/** "Venda nº 128": link só para o ADMIN, porque o OPERADOR_FINANCEIRO não acessa /vendas. */
export function OrigemDaConta({ conta }) {
  const { usuario } = useAuth()
  if (!conta.venda) return null
  const texto = `Venda nº ${conta.venda.numero}`
  return usuario.perfil === ACCESS_PROFILES.ADMIN ? (
    <Link to={`/vendas/${conta.venda.id}`}>{texto}</Link>
  ) : (
    <span>{texto}</span>
  )
}
