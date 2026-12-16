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
import { TabelaDeVendas } from '../components/TabelaDeVendas'
import { useBuscaDeVendas } from '../hooks/useVendas'

const TAMANHO_DA_PAGINA = 20
const FILTROS_PADRAO = Object.freeze({
  q: '',
  status: 'TODAS',
  clienteId: '',
  clienteNome: '',
  de: '',
  ate: '',
})
const OPCOES_DE_STATUS = [
  { valor: 'TODAS', rotulo: 'Todas' },
  { valor: 'RASCUNHO', rotulo: 'Rascunho' },
  { valor: 'CONFIRMADA', rotulo: 'Confirmada' },
  { valor: 'CANCELADA', rotulo: 'Cancelada' },
]

/**
 * Lista de vendas (RF-FE-007, rota /vendas): busca por número ou cliente, filtros de status,
 * cliente e período, paginação no servidor e tudo na URL (RNF-FE-27), com os estados de
 * carregamento, vazio (com e sem filtro), erro e sucesso (RNF-062).
 */
export default function VendasPage() {
  const location = useLocation()
  const { filtros, pagina, filtrando, definirFiltros, definirPagina, limpar } =
    useUrlFilters(FILTROS_PADRAO)
  const [aviso, setAviso] = useState(location.state?.aviso ?? null)

  const status = OPCOES_DE_STATUS.some((o) => o.valor === filtros.status)
    ? filtros.status
    : FILTROS_PADRAO.status
  const periodoInvertido = Boolean(filtros.de && filtros.ate && filtros.de > filtros.ate)
  const busca = useBuscaDeVendas(
    {
      q: filtros.q,
      status,
      clienteId: filtros.clienteId,
      de: filtros.de,
      ate: filtros.ate,
      page: pagina,
      size: TAMANHO_DA_PAGINA,
    },
    { enabled: !periodoInvertido },
  )

  const aoBuscar = useCallback((q) => definirFiltros({ q }, { substituir: true }), [definirFiltros])
  // Objeto estável: o seletor só reescreve o texto quando o cliente muda de verdade.
  const cliente = useMemo(
    () =>
      filtros.clienteId
        ? { id: filtros.clienteId, nome: filtros.clienteNome, documento: '' }
        : null,
    [filtros.clienteId, filtros.clienteNome],
  )

  const resultado = busca.data
  const vendas = resultado?.content ?? []
  const paginaInexistente =
    resultado && pagina > 0 && vendas.length === 0 && resultado.totalPages > 0
  const novaVenda = (
    <Link to="/vendas/nova" className="btn btn-primary">
      Nova venda
    </Link>
  )

  return (
    <Container className="py-5">
      <title>Vendas · MeuNegócio360</title>
      <h1>Vendas</h1>

      {aviso && <AvisoDeSucesso aoFechar={() => setAviso(null)}>{aviso}</AvisoDeSucesso>}

      <ListToolbar
        rotuloBusca="Buscar por número ou cliente"
        busca={filtros.q}
        aoBuscar={aoBuscar}
        filtros={[
          {
            nome: 'status',
            rotulo: 'Status',
            valor: status,
            opcoes: OPCOES_DE_STATUS,
            aoAlterar: (valor) => definirFiltros({ status: valor }),
          },
        ]}
      >
        {novaVenda}
      </ListToolbar>

      <Row className="g-3 align-items-end mb-3">
        <Col xs={12} md={6}>
          <ClienteSelect
            id="vendas-filtro-cliente"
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
          <Form.Group className="mb-3" controlId="vendas-filtro-de">
            <Form.Label>De</Form.Label>
            <Form.Control
              type="date"
              value={filtros.de}
              max={filtros.ate || undefined}
              onChange={(e) => definirFiltros({ de: e.target.value })}
            />
          </Form.Group>
        </Col>
        <Col xs={6} md={3}>
          <Form.Group className="mb-3" controlId="vendas-filtro-ate">
            <Form.Label>Até</Form.Label>
            <Form.Control
              type="date"
              value={filtros.ate}
              min={filtros.de || undefined}
              onChange={(e) => definirFiltros({ ate: e.target.value })}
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
            Carregando vendas…
          </div>
        ) : busca.isError ? (
          <ErrorAlert
            acao="Tentar novamente"
            aoAcionar={() => busca.refetch()}
            acaoDesabilitada={busca.isFetching}
          >
            Não foi possível carregar as vendas. Verifique sua conexão e tente novamente.
          </ErrorAlert>
        ) : paginaInexistente ? (
          <Alert variant="light" className="border">
            <p>Esta página não tem vendas.</p>
            <Button variant="outline-dark" onClick={() => definirPagina(0)}>
              Ir para a primeira página
            </Button>
          </Alert>
        ) : vendas.length === 0 ? (
          filtrando ? (
            <div role="status" className="py-4">
              <p>Nenhuma venda encontrada para os filtros aplicados.</p>
              <Button variant="outline-dark" onClick={limpar}>
                Limpar filtros
              </Button>
            </div>
          ) : (
            <div role="status" className="py-4">
              <p>Nenhuma venda registrada. Registre a primeira venda.</p>
              {novaVenda}
            </div>
          )
        ) : (
          <>
            <p className="visually-hidden" role="status">
              {resultado.totalElements === 1
                ? '1 venda encontrada.'
                : `${resultado.totalElements} vendas encontradas.`}
            </p>
            <TabelaDeVendas vendas={vendas} />
            <Paginacao
              pagina={pagina}
              totalPaginas={resultado.totalPages}
              aoMudar={definirPagina}
              desabilitada={busca.isFetching}
            />
          </>
        )}
      </div>
    </Container>
  )
}
