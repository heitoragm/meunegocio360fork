import { useEffect, useRef, useState } from 'react'
import Card from 'react-bootstrap/Card'
import Container from 'react-bootstrap/Container'
import { Link, useLocation, useParams } from 'react-router'
import { AcessoNegado } from '../../../shared/ui/AcessoNegado'
import { AvisoDeSucesso } from '../../../shared/ui/AvisoDeSucesso'
import { Carregando } from '../../../shared/ui/Carregando'
import { ErrorAlert } from '../../../shared/ui/ErrorAlert'
import { AlertaDaConta } from '../components/AlertaDaConta'
import { ContaForm } from '../components/ContaForm'
import { DetalheDaConta } from '../components/DetalheDaConta'
import { emAberto } from '../contas'
import { MENSAGEM_CONTA_NAO_ENCONTRADA } from '../erros'
import { useAcaoDaConta } from '../hooks/useAcaoDaConta'
import { useConta } from '../hooks/useContasReceber'

/**
 * Conta existente (RF-FE-008, rota /contas-receber/:id): detalhe com ações e histórico; "Editar"
 * (botão da lista, via `state.editar`, ou da própria tela) abre o formulário. RECEIVABLE_NOT_FOUND
 * vira "Conta não encontrada".
 */
export default function ContaPage() {
  const { id } = useParams()
  const location = useLocation()
  const consulta = useConta(id)
  const [aviso, setAviso] = useState(null)
  const [erro, setErro] = useState(null)
  const [editando, setEditando] = useState(Boolean(location.state?.editar))
  const mensagens = useRef(null)

  const { acionar, modal } = useAcaoDaConta({
    aoConcluir: (mensagem) => {
      setErro(null)
      setAviso(mensagem)
    },
    aoFalhar: (descricao) => {
      setAviso(null)
      setErro(descricao)
    },
  })

  // O resultado da ação é anunciado levando o foco à mensagem.
  useEffect(() => {
    if (aviso) mensagens.current?.focus()
  }, [aviso])

  if (consulta.isPending) {
    return <Carregando mensagem="Carregando a conta…" />
  }
  if (consulta.isError) {
    const falha = consulta.error
    if (falha.status === 403) return <AcessoNegado />
    if (falha.code === 'RECEIVABLE_NOT_FOUND' || falha.status === 400 || falha.status === 404) {
      return (
        <Container className="py-5">
          <title>{`${MENSAGEM_CONTA_NAO_ENCONTRADA} · MeuNegócio360`}</title>
          <h1>{MENSAGEM_CONTA_NAO_ENCONTRADA}</h1>
          <p>Ela pode não existir mais ou não pertence a esta empresa.</p>
          <Link to="/contas-receber">Voltar para as contas</Link>
        </Container>
      )
    }
    return (
      <Container className="py-5">
        <title>Conta a receber · MeuNegócio360</title>
        <h1>Conta a receber</h1>
        <ErrorAlert
          acao="Tentar novamente"
          aoAcionar={() => consulta.refetch()}
          acaoDesabilitada={consulta.isFetching}
        >
          Não foi possível carregar a conta. Verifique sua conexão e tente novamente.
        </ErrorAlert>
      </Container>
    )
  }

  const conta = consulta.data
  const recarregar = async () => {
    setErro(null)
    return (await consulta.refetch()).data
  }
  const mostrarFormulario = editando && emAberto(conta)

  return (
    <Container className="py-5">
      <div ref={mensagens} tabIndex={-1}>
        {aviso && <AvisoDeSucesso aoFechar={() => setAviso(null)}>{aviso}</AvisoDeSucesso>}
      </div>
      {erro && <AlertaDaConta erro={erro} aoRecarregar={recarregar} />}
      {mostrarFormulario ? (
        <>
          <title>Editar conta a receber · MeuNegócio360</title>
          <h1>Editar conta a receber</h1>
          <Card className="mt-3">
            <Card.Body className="p-4">
              <ContaForm
                key={`${conta.id}-${conta.versao}`}
                conta={conta}
                aoRecarregar={recarregar}
                aoCancelar={() => setEditando(false)}
              />
            </Card.Body>
          </Card>
        </>
      ) : (
        <DetalheDaConta conta={conta} aoAcionar={acionar} aoEditar={() => setEditando(true)} />
      )}
      {modal}
    </Container>
  )
}
