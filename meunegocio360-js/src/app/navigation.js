import { ACCESS_PROFILES, TODOS_OS_PERFIS, podeAcessar } from '../shared/lib/accessProfiles'

const { ADMIN, OPERADOR_COMERCIAL, OPERADOR_FINANCEIRO } = ACCESS_PROFILES

/**
 * Configuração central do menu (RF-FE-006, "Menu por perfil"; RNF-FE-16), na ordem de exibição.
 * Nenhum componente escreve itens de menu ou perfis diretamente: cada RF de módulo acrescenta aqui
 * a sua entrada, e a guarda RequireRole na rota correspondente continua obrigatória.
 * - `end`: o item só fica ativo na rota exata (Início); os demais ficam ativos nas rotas filhas.
 * - `semEmpresa`: item exibido somente quando não há empresa ativa (os demais, só com empresa).
 */
export const navigationItems = Object.freeze([
  { rota: '/', rotulo: 'Início', perfis: TODOS_OS_PERFIS, end: true },
  { rota: '/clientes', rotulo: 'Clientes', perfis: [ADMIN, OPERADOR_COMERCIAL] },
  { rota: '/fornecedores', rotulo: 'Fornecedores', perfis: [ADMIN, OPERADOR_FINANCEIRO] },
  { rota: '/catalogo', rotulo: 'Catálogo', perfis: [ADMIN, OPERADOR_COMERCIAL] },
  { rota: '/vendas', rotulo: 'Vendas', perfis: [ADMIN, OPERADOR_COMERCIAL] },
  { rota: '/empresa', rotulo: 'Empresa', perfis: TODOS_OS_PERFIS },
  { rota: '/empresa/cadastro', rotulo: 'Cadastrar empresa', perfis: [ADMIN], semEmpresa: true },
])

/**
 * Itens que o perfil pode usar conforme a empresa (`true` ativa, `false` ausente). Itens proibidos
 * não são exibidos (nem desabilitados). Sem empresa ativa só sobram os itens `semEmpresa`, para que
 * nenhum link leve a um redirecionamento automático das guardas (RF-FE-002).
 */
export function itensDeNavegacao(perfil, empresaAtiva) {
  return navigationItems.filter(
    (item) => Boolean(item.semEmpresa) !== empresaAtiva && podeAcessar(perfil, item.perfis),
  )
}
