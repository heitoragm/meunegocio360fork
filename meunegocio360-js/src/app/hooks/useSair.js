import { useCallback, useRef, useState } from 'react'
import { useAuth } from '../../features/auth'

/**
 * Ação "Sair" da barra (RF-FE-006, "Sair"; RNF-FE-25): desabilita o botão enquanto a sessão é
 * encerrada e ignora cliques repetidos, para não gerar duas requisições de logout. Em qualquer
 * resultado a sessão local termina e a guarda RequireAuth leva a /login (RF-FE-001, item 5).
 */
export function useSair() {
  const { sair } = useAuth()
  const [saindo, setSaindo] = useState(false)
  const emAndamento = useRef(false)

  const aoSair = useCallback(async () => {
    if (emAndamento.current) return
    emAndamento.current = true
    setSaindo(true)
    await sair()
  }, [sair])

  return { saindo, aoSair }
}
