import { EdicaoDeRegistroPage } from '../../../shared/ui/cadastro/EdicaoDeRegistroPage'
import { RECURSO_FORNECEDORES } from '../recurso'

/** Edição de fornecedor (RF-FE-004, rota /fornecedores/:id). */
export default function EditarFornecedorPage() {
  return <EdicaoDeRegistroPage recurso={RECURSO_FORNECEDORES} />
}
