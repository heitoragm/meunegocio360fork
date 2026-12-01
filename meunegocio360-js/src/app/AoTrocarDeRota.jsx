import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'

/**
 * Executa `executar` quando o caminho (pathname) muda, nunca na primeira carga nem em mudanças só
 * da query string (busca, filtros, página, RNF-FE-27). Não renderiza nada: isola a assinatura da
 * rota, para que layout e barra não renderizem de novo a cada mudança de URL (RF-FE-006).
 */
export function AoTrocarDeRota({ executar }) {
  const { pathname } = useLocation()
  const caminhoAnterior = useRef(pathname)

  useEffect(() => {
    if (caminhoAnterior.current === pathname) return
    caminhoAnterior.current = pathname
    executar()
  }, [pathname, executar])

  return null
}
