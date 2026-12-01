import { Link } from 'react-router'
import { SITUACAO } from '../../../shared/hooks/useCadastro'
import { ListaDeCadastroPage } from '../../../shared/ui/cadastro/ListaDeCadastroPage'
import { TabelaDeItens } from '../components/TabelaDeItens'
import { useCategoriasAtivas } from '../hooks/useCategoriasAtivas'
import { TIPO_ITEM } from '../itemCatalogo'
import { RECURSO_ITENS } from '../recurso'

/** Filtros na URL: ?q=&tipo=&categoriaId=&situacao=&page= (RNF-FE-27). */
const FILTROS_DO_CATALOGO = Object.freeze({
  q: '',
  tipo: '',
  categoriaId: '',
  situacao: SITUACAO.ATIVO,
})

const OPCOES_DE_TIPO = Object.freeze([
  { valor: '', rotulo: 'Todos' },
  { valor: TIPO_ITEM.PRODUTO, rotulo: 'Produtos' },
  { valor: TIPO_ITEM.SERVICO, rotulo: 'Serviços' },
])

/**
 * Lista do catálogo (RF-FE-005, rota /catalogo): busca por nome ou código e filtros Tipo,
 * Categoria e Situação combinados NO SERVIDOR, com atalho para a gestão de categorias.
 */
export default function CatalogoPage() {
  const categorias = useCategoriasAtivas()
  const filtrosExtras = [
    { nome: 'tipo', rotulo: 'Tipo', opcoes: OPCOES_DE_TIPO },
    {
      nome: 'categoriaId',
      rotulo: 'Categoria',
      opcoes: [
        { valor: '', rotulo: 'Sem filtro' },
        ...(categorias.data?.content ?? []).map((c) => ({ valor: c.id, rotulo: c.nome })),
      ],
      carregando: categorias.isPending,
    },
  ]

  return (
    <ListaDeCadastroPage
      recurso={RECURSO_ITENS}
      filtrosPadrao={FILTROS_DO_CATALOGO}
      filtrosExtras={filtrosExtras}
      Tabela={TabelaDeItens}
      acoesSecundarias={
        <Link to="/catalogo/categorias" className="btn btn-outline-dark">
          Categorias
        </Link>
      }
    />
  )
}
