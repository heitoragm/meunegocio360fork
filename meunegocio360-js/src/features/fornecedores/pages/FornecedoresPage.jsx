import { ListaDeCadastroPage } from '../../../shared/ui/cadastro/ListaDeCadastroPage'
import { RECURSO_FORNECEDORES } from '../recurso'

/** Lista de fornecedores (RF-FE-004, rota /fornecedores). */
export default function FornecedoresPage() {
  return <ListaDeCadastroPage recurso={RECURSO_FORNECEDORES} />
}
