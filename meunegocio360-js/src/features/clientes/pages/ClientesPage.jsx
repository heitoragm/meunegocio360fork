import { ListaDeCadastroPage } from '../../../shared/ui/cadastro/ListaDeCadastroPage'
import { RECURSO_CLIENTES } from '../recurso'

/** Lista de clientes (RF-FE-003, rota /clientes). */
export default function ClientesPage() {
  return <ListaDeCadastroPage recurso={RECURSO_CLIENTES} />
}
