import { useState } from 'react'
import { ModalDaConta } from '../components/ModalDaConta'

/**
 * Estado compartilhado pela lista e pelo detalhe para abrir os modais de baixa, estorno e
 * cancelamento (RF-FE-008). `modal` é o elemento a renderizar; `acionar(tipo, conta)` abre.
 * A `key` muda a cada abertura, para o formulário do modal recomeçar vazio.
 */
export function useAcaoDaConta({ aoConcluir, aoFalhar }) {
  const [acao, setAcao] = useState(null)
  const [aberto, setAberto] = useState(false)
  const [vez, setVez] = useState(0)

  const acionar = (tipo, conta) => {
    setAcao({ tipo, conta })
    setVez((v) => v + 1)
    setAberto(true)
  }

  const modal = acao && (
    <ModalDaConta
      key={vez}
      aberto={aberto}
      tipo={acao.tipo}
      conta={acao.conta}
      aoConcluir={(mensagem) => {
        setAberto(false)
        aoConcluir(mensagem)
      }}
      aoFalhar={(descricao) => {
        setAberto(false)
        aoFalhar(descricao)
      }}
      aoCancelar={() => setAberto(false)}
    />
  )

  return { acionar, modal }
}
