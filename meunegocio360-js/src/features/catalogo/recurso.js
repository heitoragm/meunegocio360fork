import { formatarMoeda } from '../../shared/lib/moeda'
import { criarTextosDeCadastro } from '../../shared/lib/textosDeCadastro'
import {
  alterarSituacaoDaCategoria,
  cadastrarCategoria,
  excluirCategoria,
  listarCategorias,
  obterCategoria,
  renomearCategoria,
} from './api/categoriasApi'
import {
  alterarSituacaoDoItem,
  atualizarItemCatalogo,
  cadastrarItemCatalogo,
  excluirItemCatalogo,
  listarItensCatalogo,
  obterItemCatalogo,
} from './api/itensCatalogoApi'
import { ROTULO_TIPO_ITEM } from './itemCatalogo'

// Configuração do catálogo (RF-FE-005) para os componentes de shared/ui/cadastro: API da feature,
// códigos de erro do RF-BE-005 e textos. Um ÚNICO catálogo de itens (produto ou serviço, pelo
// campo `tipo`) e o cadastro mínimo de categorias.

export const RECURSO_ITENS = Object.freeze({
  chave: 'itens-catalogo',
  rota: '/catalogo',
  prefixoId: 'item',
  api: {
    listar: listarItensCatalogo,
    obter: obterItemCatalogo,
    cadastrar: cadastrarItemCatalogo,
    atualizar: atualizarItemCatalogo,
    alterarSituacao: alterarSituacaoDoItem,
    excluir: excluirItemCatalogo,
  },
  codigos: {
    comHistorico: 'ITEM_HAS_HISTORY',
    naoEncontrado: 'ITEM_NOT_FOUND',
  },
  textos: criarTextosDeCadastro({
    singular: 'item',
    plural: 'itens',
    comHistorico:
      'Este item possui vendas ou compras vinculadas e não pode ser excluído. Você pode inativá-lo.',
    titulo: 'Catálogo',
    rotuloBusca: 'Buscar por nome ou código',
    vazio: 'O catálogo está vazio. Cadastre o primeiro produto ou serviço.',
    vazioBusca: 'Nenhum item encontrado para os filtros aplicados.',
    voltarParaLista: 'Voltar para o catálogo',
    semPermissao: 'Seu perfil não tem permissão para alterar o catálogo.',
    rotuloSeletor: 'Produto ou serviço',
    seletorPlaceholder: 'Digite o nome ou o código',
    codigoDuplicado: 'Já existe um item com este código.',
    categoriaInvalida: 'Selecione uma categoria ativa.',
    tipoImutavel: 'O tipo do item não pode ser alterado depois de criado.',
  }),
  /** Sugestões do ItemCatalogoSelect: nome, código, tipo e preço (sem estoque mínimo). */
  seletor: {
    descrever: (item) =>
      [item.codigo, ROTULO_TIPO_ITEM[item.tipo], formatarMoeda(item.preco)]
        .filter(Boolean)
        .join(' · '),
    resumir: (item) => ({
      id: item.id,
      nome: item.nome,
      codigo: item.codigo,
      tipo: item.tipo,
      unidade: item.unidade,
      preco: item.preco,
    }),
  },
})

export const RECURSO_CATEGORIAS = Object.freeze({
  chave: 'categorias',
  rota: '/catalogo/categorias',
  prefixoId: 'categoria',
  // A lista de itens mostra o nome da categoria: renomear, inativar ou excluir a atualiza também.
  chavesRelacionadas: ['itens-catalogo'],
  api: {
    listar: listarCategorias,
    obter: obterCategoria,
    cadastrar: cadastrarCategoria,
    atualizar: renomearCategoria,
    alterarSituacao: alterarSituacaoDaCategoria,
    excluir: excluirCategoria,
  },
  codigos: {
    comHistorico: 'CATEGORY_IN_USE',
    naoEncontrado: 'CATEGORY_NOT_FOUND',
  },
  textos: criarTextosDeCadastro({
    singular: 'categoria',
    plural: 'categorias',
    feminino: true,
    comHistorico:
      'Esta categoria possui itens vinculados e não pode ser excluída. Você pode inativá-la.',
    titulo: 'Categorias do catálogo',
    rotuloBusca: 'Buscar por nome',
    consequenciaInativar:
      'Ela deixa de ser oferecida nos itens e nos filtros, mas os itens que já a usam não mudam. Pode ser reativada.',
    renomear: 'Renomear categoria',
    nomeDuplicado: 'Já existe uma categoria com este nome.',
  }),
})
