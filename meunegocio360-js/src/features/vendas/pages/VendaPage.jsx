import { useEffect, useRef, useState } from 'react'
import Card from 'react-bootstrap/Card'
import Container from 'react-bootstrap/Container'
import { Link, useLocation, useParams } from 'react-router'
import { AcessoNegado } from '../../../shared/ui/AcessoNegado'
import { AvisoDeSucesso } from '../../../shared/ui/AvisoDeSucesso'
import { Carregando } from '../../../shared/ui/Carregando'
import { ErrorAlert } from '../../../shared/ui/ErrorAlert'
import { DetalheDaVenda } from '../components/DetalheDaVenda'
import { VendaForm } from '../components/VendaForm'
import { MENSAGEM_VENDA_NAO_ENCONTRADA } from '../erros'
import { useVenda } from '../hooks/useVendas'
import { STATUS_VENDA } from '../vendas'

/**
 * Venda existente (RF-FE-007, rota /vendas/:id): o rascunho abre o formulário de edição; a venda
 * confirmada ou cancelada abre o detalhe somente leitura. SALE_NOT_FOUND vira "Venda não
 * encontrada".
 */
export default function VendaPage() {
  const { id } = useParams()
  const location = useLocation()
  const consulta = useVenda(id)
  const [aviso, setAviso] = useState(location.state?.aviso ?? null)
  const mensagens = useRef(null)

  // O resultado da ação (confirmou, cancelou, salvou) é anunciado levando o foco à mensagem.
  useEffect(() => {
    if (aviso) mensagens.current?.focus()
  }, [aviso])

  if (consulta.isPending) {
    return <Carregando mensagem="Carregando a venda…" />
  }
  if (consulta.isError) {
    const erro = consulta.error
    if (erro.status === 403) return <AcessoNegado />
    // Um id malformado também não identifica nenhuma venda da empresa.
    if (erro.code === 'SALE_NOT_FOUND' || erro.status === 400 || erro.status === 404) {
      return (
        <Container className="py-5">
          <title>{`${MENSAGEM_VENDA_NAO_ENCONTRADA} · MeuNegócio360`}</title>
          <h1>{MENSAGEM_VENDA_NAO_ENCONTRADA}</h1>
          <p>Ela pode ter sido excluída ou não pertence a esta empresa.</p>
          <Link to="/vendas">Voltar para as vendas</Link>
        </Container>
      )
    }
    return (
      <Container className="py-5">
        <title>Venda · MeuNegócio360</title>
        <h1>Venda</h1>
        <ErrorAlert
          acao="Tentar novamente"
          aoAcionar={() => consulta.refetch()}
          acaoDesabilitada={consulta.isFetching}
        >
          Não foi possível carregar a venda. Verifique sua conexão e tente novamente.
        </ErrorAlert>
      </Container>
    )
  }

  const venda = consulta.data
  const recarregar = async () => (await consulta.refetch()).data
  const rascunho = venda.status === STATUS_VENDA.RASCUNHO

  return (
    <Container className="py-5">
      <div ref={mensagens} tabIndex={-1}>
        {aviso && <AvisoDeSucesso aoFechar={() => setAviso(null)}>{aviso}</AvisoDeSucesso>}
      </div>
      {rascunho ? (
        <>
          <title>Editar venda · MeuNegócio360</title>
          <h1>Editar venda</h1>
          <Card className="mt-3">
            <Card.Body className="p-4">
              <VendaForm
                key={venda.id}
                venda={venda}
                aoRecarregar={recarregar}
                aoAnunciar={setAviso}
              />
            </Card.Body>
          </Card>
        </>
      ) : (
        <DetalheDaVenda venda={venda} aoRecarregar={recarregar} aoAnunciar={setAviso} />
      )}
    </Container>
  )
}
