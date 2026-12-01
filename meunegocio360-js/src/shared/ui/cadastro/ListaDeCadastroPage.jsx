import { useCallback, useRef, useState } from 'react'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Container from 'react-bootstrap/Container'
import Spinner from 'react-bootstrap/Spinner'
import { Link, useLocation } from 'react-router'
import {
  SITUACAO,
  useAlterarSituacaoDoRegistro,
  useAtualizarListaDoCadastro,
  useBuscaDeCadastro,
} from '../../hooks/useCadastro'
import { useUrlFilters } from '../../hooks/useUrlFilters'
import { mensagemDaAcao } from '../../lib/errosDeCadastro'
import { AvisoDeSucesso } from '../AvisoDeSucesso'
import { ConfirmModal } from '../ConfirmModal'
import { ErrorAlert } from '../ErrorAlert'
import { ListToolbar } from '../ListToolbar'
import { Paginacao } from '../Paginacao'
import { ExcluirRegistroModal } from './ExcluirRegistroModal'
import { TabelaDePessoas } from './TabelaDePessoas'

const TAMANHO_DA_PAGINA = 20
const FILTROS_PADRAO = Object.freeze({ q: '', situacao: SITUACAO.ATIVO })
const SEM_FILTROS_EXTRAS = Object.freeze([])
const OPCOES_DE_SITUACAO = [
  { valor: SITUACAO.ATIVO, rotulo: 'Ativos' },
  { valor: SITUACAO.INATIVO, rotulo: 'Inativos' },
  { valor: SITUACAO.TODOS, rotulo: 'Todos' },
]

/**
 * Lista de um cadastro (clientes, RF-FE-003; fornecedores, RF-FE-004; itens e categorias do
 * catálogo, RF-FE-005): busca, filtros e paginação no servidor, tudo na URL (RNF-FE-27), com os
 * estados de carregamento, vazio, erro e sucesso (RNF-062). Textos, códigos e API vêm do `recurso`.
 *
 * Propriedades opcionais para cadastros com outra forma (os padrões são os de pessoas):
 * - `filtrosPadrao`: constante do módulo com o padrão de cada filtro da URL (inclui `q` e
 *   `situacao`); `filtrosExtras`: `[{ nome, rotulo, opcoes, carregando? }]`, exibidos antes de
 *   Situação. Um valor da URL fora das opções vale como o padrão.
 * - `Tabela`: componente da tabela dos registros (padrão: TabelaDePessoas), que recebe também
 *   `propsDaTabela` (ex.: `aoRenomear` das categorias).
 * - `renderAcao({ anunciar })`: a ação principal, na barra e na lista vazia (padrão: link "Novo …");
 *   `acoesSecundarias`: outros links da barra.
 * - `renderExtras({ anunciar })`: conteúdo adicional, como um modal próprio do cadastro.
 */
export function ListaDeCadastroPage({
  recurso,
  filtrosPadrao = FILTROS_PADRAO,
  filtrosExtras = SEM_FILTROS_EXTRAS,
  Tabela = TabelaDePessoas,
  propsDaTabela,
  renderAcao,
  acoesSecundarias,
  renderExtras,
}) {
  const { textos, rota } = recurso
  const location = useLocation()
  const { filtros, pagina, filtrando, definirFiltros, definirPagina, limpar } =
    useUrlFilters(filtrosPadrao)
  const situacaoValida = OPCOES_DE_SITUACAO.some((o) => o.valor === filtros.situacao)
  const situacao = situacaoValida ? filtros.situacao : SITUACAO.ATIVO
  const valoresExtras = Object.fromEntries(
    filtrosExtras.map((filtro) => [filtro.nome, valorDoFiltro(filtro, filtros, filtrosPadrao)]),
  )
  const busca = useBuscaDeCadastro(recurso, {
    q: filtros.q,
    situacao,
    page: pagina,
    size: TAMANHO_DA_PAGINA,
    ...valoresExtras,
  })
  const alterarSituacao = useAlterarSituacaoDoRegistro(recurso)
  const atualizarLista = useAtualizarListaDoCadastro(recurso)

  const [aviso, setAviso] = useState(location.state?.aviso ?? null)
  const [erroDaAcao, setErroDaAcao] = useState(null)
  const [inativando, setInativando] = useState(null)
  const [exclusao, setExclusao] = useState({ registro: null, aberto: false, vez: 0 })
  const [focarAoFechar, setFocarAoFechar] = useState(false)
  const mensagensRef = useRef(null)

  // Depois de inativar, reativar ou excluir, a linha (e o botão que tinha o foco) pode sumir da
  // lista: o foco vai para a mensagem do resultado, sem cair no início da página (RNF-FE-23).
  const focarMensagens = () => mensagensRef.current?.focus()
  const aoFecharModal = () => {
    if (focarAoFechar) {
      setFocarAoFechar(false)
      focarMensagens()
    }
  }

  const aoBuscar = useCallback((q) => definirFiltros({ q }, { substituir: true }), [definirFiltros])

  const anunciar = ({ mensagem, sucesso = true }) => {
    setErroDaAcao(sucesso ? null : mensagem)
    setAviso(sucesso ? mensagem : null)
  }

  /** Inativar vem do modal (o foco é tratado quando ele fecha); reativar é direto. */
  const mudarSituacao = (registro, ativo, peloModal = false) => {
    setAviso(null)
    setErroDaAcao(null)
    alterarSituacao.mutate(
      { id: registro.id, ativo, versao: registro.versao },
      {
        onSuccess: () =>
          anunciar({ mensagem: ativo ? textos.reativado : textos.inativado, sucesso: true }),
        onError: (falha) => {
          anunciar({ mensagem: mensagemDaAcao(falha, recurso), sucesso: false })
          atualizarLista()
        },
        onSettled: () => {
          if (peloModal) {
            setFocarAoFechar(true)
            setInativando(null)
          } else {
            focarMensagens()
          }
        },
      },
    )
  }

  const abrirExclusao = (registro) => {
    setAviso(null)
    setErroDaAcao(null)
    setExclusao((atual) => ({ registro, aberto: true, vez: atual.vez + 1 }))
  }

  const concluirExclusao = (resultado) => {
    setExclusao((atual) => ({ ...atual, aberto: false }))
    setFocarAoFechar(true)
    anunciar(resultado)
    if (resultado.atualizar) {
      atualizarLista()
    }
  }

  const acaoPrincipal = renderAcao ? (
    renderAcao({ anunciar })
  ) : (
    <Link to={`${rota}/novo`} className="btn btn-primary">
      {textos.novo}
    </Link>
  )

  const resultado = busca.data
  const registros = resultado?.content ?? []
  // A página pedida pode não existir mais (ex.: após excluir o último registro dela).
  const paginaInexistente =
    resultado && pagina > 0 && registros.length === 0 && resultado.totalPages > 0

  return (
    <Container className="py-5">
      <title>{`${textos.titulo} · MeuNegócio360`}</title>
      <h1>{textos.titulo}</h1>

      <div ref={mensagensRef} tabIndex={-1}>
        {aviso && <AvisoDeSucesso aoFechar={() => setAviso(null)}>{aviso}</AvisoDeSucesso>}
        {erroDaAcao && <ErrorAlert>{erroDaAcao}</ErrorAlert>}
      </div>

      <ListToolbar
        rotuloBusca={textos.rotuloBusca}
        busca={filtros.q}
        aoBuscar={aoBuscar}
        filtros={[
          ...filtrosExtras.map((filtro) => ({
            nome: filtro.nome,
            rotulo: filtro.rotulo,
            valor: valoresExtras[filtro.nome],
            opcoes: filtro.opcoes,
            aoAlterar: (valor) => definirFiltros({ [filtro.nome]: valor }),
          })),
          {
            nome: 'situacao',
            rotulo: 'Situação',
            valor: situacao,
            opcoes: OPCOES_DE_SITUACAO,
            aoAlterar: (valor) => definirFiltros({ situacao: valor }),
          },
        ]}
      >
        {acaoPrincipal}
        {acoesSecundarias}
      </ListToolbar>

      <div aria-busy={busca.isFetching}>
        {busca.isPending ? (
          <div role="status" className="d-flex align-items-center gap-2 py-4">
            <Spinner animation="border" size="sm" aria-hidden="true" />
            {textos.carregandoLista}
          </div>
        ) : busca.isError ? (
          <ErrorAlert
            acao="Tentar novamente"
            aoAcionar={() => busca.refetch()}
            acaoDesabilitada={busca.isFetching}
          >
            {textos.falhaLista}
          </ErrorAlert>
        ) : paginaInexistente ? (
          <Alert variant="light" className="border">
            <p>{textos.paginaSemRegistros}</p>
            <Button variant="outline-dark" onClick={() => definirPagina(0)}>
              Ir para a primeira página
            </Button>
          </Alert>
        ) : registros.length === 0 ? (
          <ListaVazia recurso={recurso} filtrando={filtrando} aoLimpar={limpar}>
            {acaoPrincipal}
          </ListaVazia>
        ) : (
          <>
            <p className="visually-hidden" role="status">
              {textos.encontrados(resultado.totalElements)}
            </p>
            <Tabela
              {...propsDaTabela}
              recurso={recurso}
              registros={registros}
              ocupado={alterarSituacao.isPending}
              aoInativar={(registro) => {
                setAviso(null)
                setErroDaAcao(null)
                setInativando(registro)
              }}
              aoReativar={(registro) => mudarSituacao(registro, true)}
              aoExcluir={abrirExclusao}
            />
            <Paginacao
              pagina={pagina}
              totalPaginas={resultado.totalPages}
              aoMudar={definirPagina}
              desabilitada={busca.isFetching}
            />
          </>
        )}
      </div>

      <ConfirmModal
        aberto={Boolean(inativando)}
        titulo={textos.tituloInativar}
        textoConfirmar={textos.botaoInativar}
        varianteConfirmar="primary"
        confirmando={alterarSituacao.isPending}
        aoConfirmar={() => mudarSituacao(inativando, false, true)}
        aoCancelar={() => setInativando(null)}
        aoFechado={aoFecharModal}
      >
        {inativando && (
          <p className="mb-0">
            {textos.perguntaInativar} <strong>{inativando.nome}</strong>?{' '}
            {textos.consequenciaInativar}
          </p>
        )}
      </ConfirmModal>

      <ExcluirRegistroModal
        key={exclusao.vez}
        recurso={recurso}
        registro={exclusao.registro}
        aberto={exclusao.aberto}
        aoFechar={() => setExclusao((atual) => ({ ...atual, aberto: false }))}
        aoFechado={aoFecharModal}
        aoConcluir={concluirExclusao}
      />

      {renderExtras?.({ anunciar })}
    </Container>
  )
}

/** Valor de um filtro extra lido da URL; fora das opções conhecidas, vale o padrão. */
function valorDoFiltro(filtro, filtros, padroes) {
  const valor = filtros[filtro.nome]
  // Enquanto as opções carregam (ex.: categorias), o valor da URL é mantido.
  if (filtro.carregando || filtro.opcoes.some((opcao) => opcao.valor === valor)) {
    return valor
  }
  return padroes[filtro.nome]
}

/** Vazio sem filtro convida a cadastrar; vazio com filtro oferece limpar (RF-FE-003, RNF-062). */
function ListaVazia({ recurso, filtrando, aoLimpar, children }) {
  if (filtrando) {
    return (
      <div role="status" className="py-4">
        <p>{recurso.textos.vazioBusca}</p>
        <Button variant="outline-dark" onClick={aoLimpar}>
          Limpar filtros
        </Button>
      </div>
    )
  }
  return (
    <div role="status" className="py-4">
      <p>{recurso.textos.vazio}</p>
      {children}
    </div>
  )
}
