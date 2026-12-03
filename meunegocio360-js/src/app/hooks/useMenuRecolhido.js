import { useCallback, useEffect, useRef, useState } from 'react'

/** Ponto de quebra `lg` do tema (variável CSS do Bootstrap), com o padrão de 992 px. */
function consultaDeTelaLarga() {
  const lg = getComputedStyle(document.documentElement).getPropertyValue('--bs-breakpoint-lg')
  return `(min-width: ${lg.trim() || '992px'})`
}

/**
 * Estado do menu recolhido da barra (RF-FE-006, "Comportamento do menu recolhido"), controlado pelo
 * `expanded` do Navbar, sem manipular o DOM (RNF-FE-09):
 * - seleção de item fecha (collapseOnSelect) e a mudança de rota fecha por `fechar`, ligado ao
 *   componente AoTrocarDeRota da barra;
 * - Esc fecha e devolve o foco ao hambúrguer;
 * - toque fora do cabeçalho fecha;
 * - ao chegar à tela larga (≥ lg) o estado é redefinido, sem "aberto" preso.
 */
export function useMenuRecolhido() {
  const [aberto, setAberto] = useState(false)
  const cabecalhoRef = useRef(null)
  const hamburguerRef = useRef(null)

  const fechar = useCallback(() => setAberto(false), [])
  const alternar = useCallback((expandir) => setAberto(Boolean(expandir)), [])

  useEffect(() => {
    if (!aberto) return undefined
    const aoTocar = (evento) => {
      if (!cabecalhoRef.current?.contains(evento.target)) fechar()
    }
    const telaLarga = window.matchMedia(consultaDeTelaLarga())
    const aoRedimensionar = (evento) => {
      if (evento.matches) fechar()
    }
    document.addEventListener('pointerdown', aoTocar)
    telaLarga.addEventListener('change', aoRedimensionar)
    return () => {
      document.removeEventListener('pointerdown', aoTocar)
      telaLarga.removeEventListener('change', aoRedimensionar)
    }
  }, [aberto, fechar])

  const aoTeclar = (evento) => {
    if (evento.key === 'Escape' && aberto) {
      fechar()
      hamburguerRef.current?.focus()
    }
  }

  return { aberto, alternar, fechar, cabecalhoRef, hamburguerRef, aoTeclar }
}
