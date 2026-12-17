import { useCallback, useMemo, useState } from 'react'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Col from 'react-bootstrap/Col'
import Container from 'react-bootstrap/Container'
import Form from 'react-bootstrap/Form'
import Row from 'react-bootstrap/Row'
import Spinner from 'react-bootstrap/Spinner'
import { Link, useLocation } from 'react-router'
import { useUrlFilters } from '../../../shared/hooks/useUrlFilters'
import { AvisoDeSucesso } from '../../../shared/ui/AvisoDeSucesso'
import { ErrorAlert } from '../../../shared/ui/ErrorAlert'
import { ListToolbar } from '../../../shared/ui/ListToolbar'
import { Paginacao } from '../../../shared/ui/Paginacao'
import { ClienteSelect } from '../../clientes'
import { AlertaDaConta } from '../components/AlertaDaConta'
import { ResumoDasContas } from '../components/ResumoDasContas'
import { TabelaDeContas } from '../components/TabelaDeContas'
import { OPCOES_DE_ORIGEM, OPCOES_DE_SITUACAO } from '../contas'
import { useAcaoDaConta } from '../hooks/useAcaoDaConta'
import { useBuscaDeContas, useResumoDeContas } from '../hooks/useContasReceber'

const TAMANHO_DA_PAGINA = 20
const FILTROS_PADRAO = Object.freeze({
  q: '',
  status: 'EM_ABERTO',
  clienteId: '',
  clienteNome: '',
  vencimentoDe: '',
  vencimentoAte: '',
  origem: '',
})

/**
 * Lista de contas a receber (RF-FE-008, rota /contas-receber): resumo por situação, busca por
 * descrição ou cliente, filtros, paginação no servidor e tudo na URL (RNF-FE-27), com os estados
 * de carregamento, vazio (com e sem filtro), erro e sucesso (RNF-062). Baixa, estorno e
 * cancelamento acontecem em modais, sem sair da lista.
 */
export default function ContasReceberPage() {
  const location = useLocation()
  const { filtros, pagina, filtrando, definirFiltros, definirPagina, limpar } =
    useUrlFilters(FILTROS_PADRAO)
  const [aviso, setAviso] = useState(location.state?.aviso ?? null)
  const [erro, setErro] = useState(null)

  const status = OPCOES_DE_SITUACAO.some((o) => o.valor === filtros.status)
    ? filtros.status
    : FILTROS_PADRAO.status
  const origem = OPCOES_DE_ORIGEM.some((o) => o.valor === filtros.origem) ? filtros.origem : ''
  const periodoInvertido = Boolean(
    filtros.vencimentoDe && filtros.vencimentoAte && filtros.vencimentoDe > filtros.vencimentoAte,
  )
  const filtrosDoResumo = {
    q: filtros.q,
    clienteId: filtros.clienteId,
    origem,
    vencimentoDe: filtros.vencimentoDe,
    vencimentoAte: filtros.vencimentoAte,
  }
  const busca = useBuscaDeContas(
    { ...filtrosDoResumo, status, page: pagina, size: TAMANHO_DA_PAGINA },
    { enabled: !periodoInvertido },
  )
  const resumo = useResumoDeContas(filtrosDoResumo, { enabled: !periodoInvertido })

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

  const recarregar = () => {
    setErro(null)
    busca.refetch()
    resumo.refetch()
  }

  const aoBuscar = useCallback((q) => definirFiltros({ q }, { substituir: true }), [definirFiltros])
  const cliente = useMemo(
    () =>
      filtros.clienteId
        ? { id: filtros.clienteId, nome: filtros.clienteNome, documento: '' }
        : null,
    [filtros.clienteId, filtros.clienteNome],
  )

  const resultado = busca.data
  const contas = resultado?.content ?? []
  const paginaInexistente =
    resultado && pagina > 0 && contas.length === 0 && resultado.totalPages > 0
  const novaConta = (
    <Link to="/contas-receber/nova" className="btn btn-primary">
      Nova conta
    </Link>
  )

  return (
    <Container className="py-5">
      <title>Contas a receber · MeuNegócio360</title>
      <h1>Contas a receber</h1>

      {aviso && <AvisoDeSucesso aoFechar={() => setAviso(null)}>{aviso}</AvisoDeSucesso>}
      {erro && <AlertaDaConta erro={erro} aoRecarregar={recarregar} />}

      <ResumoDasContas
        consulta={resumo}
        situacao={status}
        aoEscolher={(valor) => definirFiltros({ status: valor })}
      />

      <ListToolbar
        rotuloBusca="Buscar por descrição ou cliente"
        busca={filtros.q}
        aoBuscar={aoBuscar}
        filtros={[
          {
            nome: 'status',
            rotulo: 'Situação',
            valor: status,
            opcoes: OPCOES_DE_SITUACAO,
            aoAlterar: (valor) => definirFiltros({ status: valor }),
          },
          {
            nome: 'origem',
            rotulo: 'Origem',
            valor: origem,
            opcoes: OPCOES_DE_ORIGEM,
            aoAlterar: (valor) => definirFiltros({ origem: valor }),
          },
        ]}
      >
        {novaConta}
      </ListToolbar>

      <Row className="g-3 align-items-end mb-3">
        <Col xs={12} md={6}>
          <ClienteSelect
            id="contas-filtro-cliente"
            label="Cliente"
            value={cliente}
            onChange={(escolhido) =>
              definirFiltros({
                clienteId: escolhido?.id ?? '',
                clienteNome: escolhido?.nome ?? '',
              })
            }
          />
          {filtros.clienteId && (
            <Button
              variant="outline-dark"
              className="mb-3"
              onClick={() => definirFiltros({ clienteId: '', clienteNome: '' })}
            >
              Limpar cliente
            </Button>
          )}
        </Col>
        <Col xs={6} md={3}>
          <Form.Group className="mb-3" controlId="contas-filtro-de">
            <Form.Label>Vencimento de</Form.Label>
            <Form.Control
              type="date"
              value={filtros.vencimentoDe}
              max={filtros.vencimentoAte || undefined}
              onChange={(e) => definirFiltros({ vencimentoDe: e.target.value })}
            />
          </Form.Group>
        </Col>
        <Col xs={6} md={3}>
          <Form.Group className="mb-3" controlId="contas-filtro-ate">
            <Form.Label>Vencimento até</Form.Label>
            <Form.Control
              type="date"
              value={filtros.vencimentoAte}
              min={filtros.vencimentoDe || undefined}
              onChange={(e) => definirFiltros({ vencimentoAte: e.target.value })}
            />
          </Form.Group>
        </Col>
      </Row>

      <div aria-busy={busca.isFetching}>
        {periodoInvertido ? (
          <Alert variant="warning" role="alert">
            A data inicial não pode ser posterior à data final.
          </Alert>
        ) : busca.isPending ? (
          <div role="status" className="d-flex align-items-center gap-2 py-4">
            <Spinner animation="border" size="sm" aria-hidden="true" />
            Carregando contas…
          </div>
        ) : busca.isError ? (
          <ErrorAlert
            acao="Tentar novamente"
            aoAcionar={() => busca.refetch()}
            acaoDesabilitada={busca.isFetching}
          >
            Não foi possível carregar as contas. Verifique sua conexão e tente novamente.
          </ErrorAlert>
        ) : paginaInexistente ? (
          <Alert variant="light" className="border">
            <p>Esta página não tem contas.</p>
            <Button variant="outline-dark" onClick={() => definirPagina(0)}>
              Ir para a primeira página
            </Button>
          </Alert>
        ) : contas.length === 0 ? (
          filtrando ? (
            <div role="status" className="py-4">
              <p>Nenhuma conta encontrada para os filtros aplicados.</p>
              <Button variant="outline-dark" onClick={limpar}>
                Limpar filtros
              </Button>
            </div>
          ) : (
            <div role="status" className="py-4">
              <p>Nenhuma conta a receber. Lance uma conta ou confirme uma venda.</p>
              {novaConta}
            </div>
          )
        ) : (
          <>
            <p className="visually-hidden" role="status">
              {resultado.totalElements === 1
                ? '1 conta encontrada.'
                : `${resultado.totalElements} contas encontradas.`}
            </p>
            <TabelaDeContas contas={contas} aoAcionar={acionar} />
            <Paginacao
              pagina={pagina}
              totalPaginas={resultado.totalPages}
              aoMudar={definirPagina}
              desabilitada={busca.isFetching}
            />
          </>
        )}
      </div>
      {modal}
    </Container>
  )
}
