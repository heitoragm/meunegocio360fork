import { NovoRegistroPage } from '../../../shared/ui/cadastro/NovoRegistroPage'
import { RECURSO_FORNECEDORES } from '../recurso'

/** Cadastro de fornecedor (RF-FE-004, rota /fornecedores/novo). */
export default function NovoFornecedorPage() {
  return <NovoRegistroPage recurso={RECURSO_FORNECEDORES} />
}
