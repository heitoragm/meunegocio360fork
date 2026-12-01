import { EdicaoDeRegistroPage } from '../../../shared/ui/cadastro/EdicaoDeRegistroPage'
import { ItemCatalogoForm } from '../components/ItemCatalogoForm'
import { valoresDoFormularioDeItem } from '../itemCatalogo'
import { RECURSO_ITENS } from '../recurso'

/** Edição de produto ou serviço (RF-FE-005, rota /catalogo/:id); ITEM_NOT_FOUND → "Item não encontrado". */
export default function EditarItemPage() {
  return (
    <EdicaoDeRegistroPage
      recurso={RECURSO_ITENS}
      Formulario={ItemCatalogoForm}
      valoresDoFormulario={valoresDoFormularioDeItem}
    />
  )
}
