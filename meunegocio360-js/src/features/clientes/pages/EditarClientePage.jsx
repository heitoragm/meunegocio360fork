import { EdicaoDeRegistroPage } from '../../../shared/ui/cadastro/EdicaoDeRegistroPage'
import { RECURSO_CLIENTES } from '../recurso'

/** Edição de cliente (RF-FE-003, rota /clientes/:id). */
export default function EditarClientePage() {
  return <EdicaoDeRegistroPage recurso={RECURSO_CLIENTES} />
}
