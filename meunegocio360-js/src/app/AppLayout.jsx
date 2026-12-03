import { Suspense, useCallback, useRef } from 'react'
import { Outlet } from 'react-router'
import { AppFooter } from '../shared/ui/AppFooter'
import { Carregando } from '../shared/ui/Carregando'
import { SkipLink } from '../shared/ui/SkipLink'
import { ESTADO_EMPRESA, useEmpresa } from '../features/empresa'
import { AoTrocarDeRota } from './AoTrocarDeRota'
import { BarraDeNavegacao } from './BarraDeNavegacao'

const ID_DO_CONTEUDO = 'conteudo-principal'

/**
 * Layout das rotas protegidas (RF-FE-002, RF-FE-006): skip link, barra (header/nav), um único
 * `main` focável ao redor das páginas e o rodapé no fim da janela (o #root é uma coluna flex em
 * que o main cresce). Nada é renderizado antes de a empresa ser resolvida, sem "flash" de itens;
 * a tela transitória de carregamento não tem rodapé.
 */
export function AppLayout() {
  const { estado } = useEmpresa()
  const conteudoRef = useRef(null)

  // Troca de caminho: foco no conteúdo principal e página no topo, para o leitor de tela anunciar a
  // nova tela e o teclado não ficar preso no menu (RF-FE-006, "Estrutura da página", item 3).
  const focarConteudo = useCallback(() => {
    conteudoRef.current?.focus({ preventScroll: true })
    // "instant" ignora o scroll-behavior suave do Bootstrap: a nova tela já abre no topo.
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [])

  if (estado === ESTADO_EMPRESA.CARREGANDO) {
    return <Carregando mensagem="Carregando os dados da empresa…" />
  }

  return (
    <>
      <AoTrocarDeRota executar={focarConteudo} />
      <SkipLink alvo={ID_DO_CONTEUDO} />
      <BarraDeNavegacao />
      <main
        ref={conteudoRef}
        id={ID_DO_CONTEUDO}
        tabIndex={-1}
        className="flex-grow-1 d-flex flex-column mn-conteudo-principal"
      >
        <Suspense fallback={<Carregando />}>
          <Outlet />
        </Suspense>
      </main>
      <AppFooter />
    </>
  )
}
