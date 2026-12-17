import Button from 'react-bootstrap/Button'
import Container from 'react-bootstrap/Container'
import Dropdown from 'react-bootstrap/Dropdown'
import Nav from 'react-bootstrap/Nav'
import Navbar from 'react-bootstrap/Navbar'
import NavDropdown from 'react-bootstrap/NavDropdown'
import Spinner from 'react-bootstrap/Spinner'
import { Link, NavLink, useLocation } from 'react-router'
import { useAuth } from '../features/auth'
import { ESTADO_EMPRESA, useEmpresa } from '../features/empresa'
import icone from '../shared/assets/icone-meunegocio360-branco.png'
import { NOME_DO_PERFIL } from '../shared/lib/accessProfiles'
import { AoTrocarDeRota } from './AoTrocarDeRota'
import { useMenuRecolhido } from './hooks/useMenuRecolhido'
import { useSair } from './hooks/useSair'
import { entradasDoMenu, itensDeNavegacao } from './navigation'

function itensDoEstado(perfil, estado) {
  if (estado === ESTADO_EMPRESA.ATIVA) return itensDeNavegacao(perfil, true)
  if (estado === ESTADO_EMPRESA.AUSENTE) return itensDeNavegacao(perfil, false)
  return []
}

const pertenceA = (rota, caminho) => caminho === rota || caminho.startsWith(`${rota}/`)

/**
 * Grupo do menu (RF-FE-006, "Evolução para grupos"): menu suspenso em tela larga (botão com
 * `aria-expanded`, setas e Esc) e, no menu recolhido, um título com os itens listados abaixo,
 * sem menu aninhado. Fica ativo quando a rota atual pertence a um de seus itens.
 */
function GrupoDoMenu({ grupo, itens }) {
  const { pathname } = useLocation()
  const ativo = itens.some((item) => pertenceA(item.rota, pathname))
  return (
    <>
      <NavDropdown title={grupo} id={`grupo-${grupo}`} active={ativo} className="d-none d-lg-block">
        {itens.map((item) => (
          <NavDropdown.Item key={item.rota} as={NavLink} to={item.rota} eventKey={item.rota}>
            {item.rotulo}
          </NavDropdown.Item>
        ))}
      </NavDropdown>
      <div className="d-lg-none">
        <span className={`nav-link fw-semibold disabled${ativo ? ' active' : ''}`}>{grupo}</span>
        {itens.map((item) => (
          <Nav.Link
            key={item.rota}
            as={NavLink}
            to={item.rota}
            eventKey={item.rota}
            className="ps-4"
          >
            {item.rotulo}
          </Nav.Link>
        ))}
      </div>
    </>
  )
}

function ConteudoDoSair({ saindo }) {
  return saindo ? (
    <>
      <Spinner as="span" animation="border" size="sm" aria-hidden="true" className="me-2" />
      Saindo...
    </>
  ) : (
    'Sair'
  )
}

/**
 * Menu da conta em tela larga (RF-FE-006, "Tela larga"): o botão mostra o primeiro nome; o menu,
 * nome completo, perfil, empresa e Sair. `autoClose="outside"` mantém o menu aberto enquanto a
 * sessão é encerrada, para "Saindo..." ficar visível; Esc fecha e devolve o foco ao botão.
 */
function MenuDaConta({ usuario, perfil, empresa, saindo, aoSair }) {
  const primeiroNome = usuario.nome.trim().split(/\s+/)[0]
  const nome = usuario.nome.trim().split(/\s+/).slice(1).join(/\s+/)
  return (
    <Dropdown align="end" autoClose="outside">
      <Dropdown.Toggle
        id="menu-da-conta"
        variant="outline-dark"
        aria-label={`Menu da conta de ${usuario.nome}`}
      >
        {primeiroNome}
      </Dropdown.Toggle>
      <Dropdown.Menu className="mn-menu-da-conta">
        <Dropdown.ItemText>{nome}</Dropdown.ItemText>
        <Dropdown.ItemText className="fw-semibold text-break">{perfil}</Dropdown.ItemText>
        {empresa && (
          <Dropdown.ItemText className="text-break">
            <span className="visually-hidden">Empresa: </span>
            {empresa}
          </Dropdown.ItemText>
        )}
        <Dropdown.Divider />
        <Dropdown.Item as="button" onClick={aoSair} disabled={saindo}>
          <ConteudoDoSair saindo={saindo} />
        </Dropdown.Item>
      </Dropdown.Menu>
    </Dropdown>
  )
}

/**
 * Barra de navegação do AppLayout (RF-FE-006, que refina o RF-FE-002): laranja com texto Preto
 * (RNF-FE, seção 2.2), itens por perfil e estado da empresa (RNF-FE-16), item ativo com negrito e
 * barra inferior, menu da conta e menu recolhido abaixo de lg. Não é fixa (WCAG 2.4.11).
 * As variantes larga e estreita da conta usam d-none, para não coexistirem na árvore de
 * acessibilidade.
 */
export function BarraDeNavegacao() {
  const { usuario } = useAuth()
  const { estado, nomeExibicao } = useEmpresa()
  const { saindo, aoSair } = useSair()
  const { aberto, alternar, fechar, cabecalhoRef, hamburguerRef, aoTeclar } = useMenuRecolhido()
  const itens = itensDoEstado(usuario.perfil, estado)
  const perfil = NOME_DO_PERFIL[usuario.perfil] ?? usuario.perfil

  return (
    <header ref={cabecalhoRef} onKeyDown={aoTeclar}>
      <AoTrocarDeRota executar={fechar} />
      <Navbar
        as="nav"
        aria-label="Navegação principal"
        bg="primary"
        data-bs-theme="light"
        expand="lg"
        collapseOnSelect
        expanded={aberto}
        onToggle={alternar}
      >
        <Container>
          <Navbar.Toggle
            ref={hamburguerRef}
            aria-controls="menu-principal"
            aria-expanded={aberto}
            label="Abrir menu de navegação"
            className="order-0"
          />

          <Navbar.Brand
            as={Link}
            to="/"
            id="marca-principal"
            aria-label="MeuNegócio360 — início"
            className="mn-marca-navbar order-1 mx-auto ms-lg-0 me-lg-4"
          >
            <img src={icone} alt="" width={94} height={96} />
          </Navbar.Brand>

          {/* Ícone apenas visual: a busca global está fora do escopo (RF-FE-006). */}
          <span className="mn-icone-pesquisa order-2 d-lg-none" aria-hidden="true">
            <svg viewBox="0 0 16 16" width="22" height="22" fill="currentColor" focusable="false">
              <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
            </svg>
          </span>

          <Navbar.Collapse id="menu-principal" className="order-3">
            <Nav className="me-auto">
              {entradasDoMenu(itens).map((entrada) =>
                entrada.grupo ? (
                  <GrupoDoMenu key={entrada.grupo} grupo={entrada.grupo} itens={entrada.itens} />
                ) : (
                  <Nav.Link
                    key={entrada.rota}
                    as={NavLink}
                    to={entrada.rota}
                    end={entrada.end}
                    eventKey={entrada.rota}
                  >
                    {entrada.rotulo}
                  </Nav.Link>
                ),
              )}
            </Nav>

            <div className="d-none d-lg-flex align-items-center gap-3">
              <MenuDaConta
                usuario={usuario}
                perfil={perfil}
                empresa={nomeExibicao}
                saindo={saindo}
                aoSair={aoSair}
              />
            </div>

            <div className="d-lg-none">
              <hr className="my-2 border-dark opacity-100" />
              <div className="py-2">
                <p className="mb-1 fw-semibold text-break">{usuario.nome}</p>
                <p className="mb-0">{perfil}</p>
                {nomeExibicao && (
                  <p className="mb-3 fw-semibold text-break">
                    <span className="visually-hidden">Empresa: </span>
                    {nomeExibicao}
                  </p>
                )}
                <Button variant="outline-dark" className="w-100" onClick={aoSair} disabled={saindo}>
                  <ConteudoDoSair saindo={saindo} />
                </Button>
              </div>
            </div>
          </Navbar.Collapse>
        </Container>
      </Navbar>
    </header>
  )
}
