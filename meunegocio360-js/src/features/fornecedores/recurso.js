import { criarTextosDeCadastro } from '../../shared/lib/textosDeCadastro'
import {
  alterarSituacaoDoFornecedor,
  atualizarFornecedor,
  cadastrarFornecedor,
  excluirFornecedor,
  listarFornecedores,
  obterFornecedor,
} from './api/fornecedoresApi'

/**
 * Configuração do cadastro de fornecedores (RF-FE-004) para os componentes de shared/ui/cadastro:
 * API da feature, códigos de erro SUPPLIER_* (RF-BE-004) e textos com "fornecedor".
 */
export const RECURSO_FORNECEDORES = Object.freeze({
  chave: 'fornecedores',
  rota: '/fornecedores',
  prefixoId: 'fornecedor',
  api: {
    listar: listarFornecedores,
    obter: obterFornecedor,
    cadastrar: cadastrarFornecedor,
    atualizar: atualizarFornecedor,
    alterarSituacao: alterarSituacaoDoFornecedor,
    excluir: excluirFornecedor,
  },
  codigos: {
    documentoDuplicado: 'SUPPLIER_DOCUMENT_DUPLICATE',
    comHistorico: 'SUPPLIER_HAS_HISTORY',
    naoEncontrado: 'SUPPLIER_NOT_FOUND',
  },
  textos: criarTextosDeCadastro({
    singular: 'fornecedor',
    plural: 'fornecedores',
    comHistorico:
      'Este fornecedor possui pedidos de compra ou contas a pagar vinculados e não pode ser excluído. Você pode inativá-lo.',
  }),
})
