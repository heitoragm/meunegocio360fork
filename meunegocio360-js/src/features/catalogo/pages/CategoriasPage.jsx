import { useState } from 'react'
import Button from 'react-bootstrap/Button'
import { Link } from 'react-router'
import { ListaDeCadastroPage } from '../../../shared/ui/cadastro/ListaDeCadastroPage'
import { CategoriaModal } from '../components/CategoriaModal'
import { TabelaDeCategorias } from '../components/TabelaDeCategorias'
import { RECURSO_CATEGORIAS } from '../recurso'

/**
 * Gestão mínima de categorias (RF-FE-005, rota /catalogo/categorias): lista com busca e situação,
 * "Nova categoria" e "Renomear" em modal, inativar/reativar e excluir. CATEGORY_IN_USE mantém o
 * modal de exclusão aberto e oferece "Inativar categoria".
 */
export default function CategoriasPage() {
  const [modal, setModal] = useState({ aberto: false, categoria: null, vez: 0 })
  const abrir = (categoria) =>
    setModal((atual) => ({ aberto: true, categoria, vez: atual.vez + 1 }))
  const fechar = () => setModal((atual) => ({ ...atual, aberto: false }))

  return (
    <ListaDeCadastroPage
      recurso={RECURSO_CATEGORIAS}
      Tabela={TabelaDeCategorias}
      propsDaTabela={{ aoRenomear: abrir }}
      renderAcao={() => (
        <Button variant="primary" onClick={() => abrir(null)}>
          {RECURSO_CATEGORIAS.textos.novo}
        </Button>
      )}
      acoesSecundarias={
        <Link to="/catalogo" className="btn btn-outline-dark">
          Voltar ao catálogo
        </Link>
      }
      renderExtras={({ anunciar }) => (
        <CategoriaModal
          // Cada abertura começa um formulário novo, sem dados nem erros da anterior.
          key={modal.vez}
          aberto={modal.aberto}
          categoria={modal.categoria}
          aoFechar={fechar}
          aoConcluir={(mensagem) => {
            fechar()
            anunciar({ mensagem })
          }}
        />
      )}
    />
  )
}
