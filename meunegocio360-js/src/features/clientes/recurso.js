import { criarTextosDeCadastro } from '../../shared/lib/textosDeCadastro'
import {
  alterarSituacaoDoCliente,
  atualizarCliente,
  cadastrarCliente,
  excluirCliente,
  listarClientes,
  obterCliente,
} from './api/clientesApi'

/**
 * Configuração do cadastro de clientes (RF-FE-003) para os componentes de shared/ui/cadastro:
 * API da feature, códigos de erro CUSTOMER_* (RF-BE-003) e textos com "cliente".
 */
export const RECURSO_CLIENTES = Object.freeze({
  chave: 'clientes',
  rota: '/clientes',
  prefixoId: 'cliente',
  api: {
    listar: listarClientes,
    obter: obterCliente,
    cadastrar: cadastrarCliente,
    atualizar: atualizarCliente,
    alterarSituacao: alterarSituacaoDoCliente,
    excluir: excluirCliente,
  },
  codigos: {
    documentoDuplicado: 'CUSTOMER_DOCUMENT_DUPLICATE',
    comHistorico: 'CUSTOMER_HAS_HISTORY',
    naoEncontrado: 'CUSTOMER_NOT_FOUND',
  },
  textos: criarTextosDeCadastro({
    singular: 'cliente',
    plural: 'clientes',
    comHistorico:
      'Este cliente possui vendas ou ordens de serviço vinculadas e não pode ser excluído. Você pode inativá-lo.',
  }),
})
