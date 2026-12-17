import { createBrowserRouter } from 'react-router'
import { ACCESS_PROFILES } from '../shared/lib/accessProfiles'
import { LoginPage, RequireAuth, RequireRole } from '../features/auth'
import {
  CadastroEmpresaPage,
  EmpresaPage,
  EmpresaProvider,
  RequireEmpresa,
} from '../features/empresa'
import {
  ClienteSelectDevPage,
  ClientesPage,
  EditarClientePage,
  NovoClientePage,
} from '../features/clientes'
import {
  EditarFornecedorPage,
  FornecedorSelectDevPage,
  FornecedoresPage,
  NovoFornecedorPage,
} from '../features/fornecedores'
import {
  CatalogoPage,
  CategoriasPage,
  EditarItemPage,
  ItemSelectDevPage,
  NovoItemPage,
} from '../features/catalogo'
import { InicioPage } from '../features/inicio'
import { ContaPage, ContasReceberPage, NovaContaPage } from '../features/contasreceber'
import { NovaVendaPage, VendaPage, VendasPage } from '../features/vendas'
import { AppLayout } from './AppLayout'
import { NaoEncontradaPage } from './pages'
import { RootLayout } from './RootLayout'

/**
 * Sessão (RequireAuth) → empresa (EmpresaProvider) → layout (AppLayout) → guardas de perfil e de
 * empresa ativa (RF-FE-002). Cada RF seguinte acrescenta suas rotas sob RequireEmpresa, com
 * RequireRole conforme a tabela "Perfis e acesso".
 */
export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { path: '/login', element: <LoginPage /> },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <EmpresaProvider />,
            children: [
              {
                element: <AppLayout />,
                children: [
                  {
                    path: '/empresa/cadastro',
                    element: (
                      <RequireRole perfis={[ACCESS_PROFILES.ADMIN]}>
                        <CadastroEmpresaPage />
                      </RequireRole>
                    ),
                  },
                  {
                    element: <RequireEmpresa />,
                    children: [
                      { path: '/', element: <InicioPage /> },
                      { path: '/empresa', element: <EmpresaPage /> },
                      {
                        element: (
                          <RequireRole
                            perfis={[ACCESS_PROFILES.ADMIN, ACCESS_PROFILES.OPERADOR_COMERCIAL]}
                          />
                        ),
                        children: [
                          { path: '/clientes', element: <ClientesPage /> },
                          { path: '/clientes/novo', element: <NovoClientePage /> },
                          { path: '/clientes/:id', element: <EditarClientePage /> },
                          // Catálogo de produtos e serviços (RF-FE-005), mesmos perfis.
                          { path: '/catalogo', element: <CatalogoPage /> },
                          { path: '/catalogo/novo', element: <NovoItemPage /> },
                          { path: '/catalogo/categorias', element: <CategoriasPage /> },
                          { path: '/catalogo/:id', element: <EditarItemPage /> },
                          // Registro de vendas (RF-FE-007), mesmos perfis.
                          { path: '/vendas', element: <VendasPage /> },
                          { path: '/vendas/nova', element: <NovaVendaPage /> },
                          { path: '/vendas/:id', element: <VendaPage /> },
                          // Rotas /dev/* de apoio aos seletores: só em desenvolvimento; no build
                          // de produção a condição é falsa e a página nem entra no pacote.
                          ...(import.meta.env.DEV
                            ? [
                                { path: '/dev/cliente-select', element: <ClienteSelectDevPage /> },
                                { path: '/dev/item-select', element: <ItemSelectDevPage /> },
                              ]
                            : []),
                        ],
                      },
                      {
                        // Perfis invertidos em relação a clientes (RF-FE-004).
                        element: (
                          <RequireRole
                            perfis={[ACCESS_PROFILES.ADMIN, ACCESS_PROFILES.OPERADOR_FINANCEIRO]}
                          />
                        ),
                        children: [
                          { path: '/fornecedores', element: <FornecedoresPage /> },
                          { path: '/fornecedores/novo', element: <NovoFornecedorPage /> },
                          { path: '/fornecedores/:id', element: <EditarFornecedorPage /> },
                          // Contas a receber (RF-FE-008), mesmos perfis.
                          { path: '/contas-receber', element: <ContasReceberPage /> },
                          { path: '/contas-receber/nova', element: <NovaContaPage /> },
                          { path: '/contas-receber/:id', element: <ContaPage /> },
                          ...(import.meta.env.DEV
                            ? [
                                {
                                  path: '/dev/fornecedor-select',
                                  element: <FornecedorSelectDevPage />,
                                },
                              ]
                            : []),
                        ],
                      },
                    ],
                  },
                  // 404 dentro do layout (barra e rodapé, RF-FE-006), para qualquer perfil e
                  // estado da empresa; sem sessão, RequireAuth leva ao login antes.
                  { path: '*', element: <NaoEncontradaPage /> },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
])
