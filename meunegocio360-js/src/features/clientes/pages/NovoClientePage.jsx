import { NovoRegistroPage } from '../../../shared/ui/cadastro/NovoRegistroPage'
import { RECURSO_CLIENTES } from '../recurso'

/** Cadastro de cliente (RF-FE-003, rota /clientes/novo). */
export default function NovoClientePage() {
  return <NovoRegistroPage recurso={RECURSO_CLIENTES} />
}
