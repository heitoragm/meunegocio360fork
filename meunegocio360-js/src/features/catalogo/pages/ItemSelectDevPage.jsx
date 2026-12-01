import { useId, useState } from 'react'
import Form from 'react-bootstrap/Form'
import { formatarMoeda } from '../../../shared/lib/moeda'
import { PaginaDeApoioDoSeletor } from '../../../shared/ui/cadastro/PaginaDeApoioDoSeletor'
import { ItemCatalogoSelect } from '../components/ItemCatalogoSelect'
import { ROTULO_TIPO_ITEM, TIPO_ITEM } from '../itemCatalogo'

/**
 * Rota de apoio /dev/item-select (RF-FE-005), registrada só em desenvolvimento. Permite verificar
 * o ItemCatalogoSelect com e sem `tipo`: com tipo="PRODUTO" (o uso das telas de estoque), nenhum
 * serviço é sugerido.
 */
export default function ItemSelectDevPage() {
  return (
    <PaginaDeApoioDoSeletor
      titulo="ItemCatalogoSelect"
      descricao="Página de apoio, disponível só em desenvolvimento. Busca somente itens ativos; a propriedade tipo é repassada à API."
      descrever={(item) =>
        `${item.nome} — ${ROTULO_TIPO_ITEM[item.tipo]}, ${formatarMoeda(item.preco)}`
      }
    >
      {(valor, aoMudar) => <SeletorComTipo valor={valor} aoMudar={aoMudar} />}
    </PaginaDeApoioDoSeletor>
  )
}

function SeletorComTipo({ valor, aoMudar }) {
  const id = useId()
  const [tipo, setTipo] = useState('')
  return (
    <>
      <Form.Group className="mb-3" controlId={`${id}-tipo`}>
        <Form.Label>Propriedade tipo do seletor</Form.Label>
        <Form.Select
          value={tipo}
          onChange={(e) => {
            setTipo(e.target.value)
            aoMudar(null)
          }}
        >
          <option value="">Sem tipo (produtos e serviços)</option>
          <option value={TIPO_ITEM.PRODUTO}>PRODUTO (telas de estoque)</option>
          <option value={TIPO_ITEM.SERVICO}>SERVICO</option>
        </Form.Select>
      </Form.Group>
      <ItemCatalogoSelect
        // Trocar o tipo recomeça o seletor, sem sugestões do filtro anterior.
        key={tipo}
        tipo={tipo || undefined}
        value={valor}
        onChange={aoMudar}
      />
    </>
  )
}
