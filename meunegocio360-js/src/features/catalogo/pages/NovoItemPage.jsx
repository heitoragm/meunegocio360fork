import { NovoRegistroPage } from '../../../shared/ui/cadastro/NovoRegistroPage'
import { ItemCatalogoForm } from '../components/ItemCatalogoForm'
import { RECURSO_ITENS } from '../recurso'

/** Cadastro de produto ou serviço (RF-FE-005, rota /catalogo/novo). */
export default function NovoItemPage() {
  return <NovoRegistroPage recurso={RECURSO_ITENS} Formulario={ItemCatalogoForm} />
}
