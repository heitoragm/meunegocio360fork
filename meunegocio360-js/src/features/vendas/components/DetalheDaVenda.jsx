import { useState } from 'react'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Table from 'react-bootstrap/Table'
import { Link } from 'react-router'
import { ACCESS_PROFILES } from '../../../shared/lib/accessProfiles'
import { formatarData, formatarDataHora } from '../../../shared/lib/datas'
import { formatarDocumento } from '../../../shared/lib/documento'
import { quantidadeDeDecimal, formatarDecimalDaApi } from '../../../shared/lib/money'
import { ErrorAlert } from '../../../shared/ui/ErrorAlert'
import { useAuth } from '../../auth'
import { useEmpresa } from '../../empresa'
import { descreverErroDaVenda } from '../erros'
import { useCancelarVenda } from '../hooks/useVendas'
import { STATUS_VENDA } from '../vendas'
import { CancelarVendaModal } from './CancelarVendaModal'
import { StatusDaVendaBadge } from './StatusDaVendaBadge'

const ROTULO_ACAO = Object.freeze({ VENDA_CONFIRMADA: 'Confirmada', VENDA_CANCELADA: 'Cancelada' })

/**
 * Venda confirmada ou cancelada, somente leitura (RF-FE-007, "Detalhe"): dados, itens e total
 * devolvidos pelo servidor, contas a receber geradas, histórico e o cancelamento da venda
 * confirmada. As contas só viram link para o ADMIN: o OPERADOR_COMERCIAL não acessa esse módulo.
 */
export function DetalheDaVenda({ venda, aoRecarregar, aoAnunciar }) {
  const { usuario } = useAuth()
  const { empresa } = useEmpresa()
  const fuso = empresa?.fusoHorario
  const cancelar = useCancelarVenda()
  const [cancelando, setCancelando] = useState(false)
  const [vezDoModal, setVezDoModal] = useState(0)
  const [erroDoModal, setErroDoModal] = useState(null)
  const [erro, setErro] = useState(null)
  const confirmada = venda.status === STATUS_VENDA.CONFIRMADA
  const cancelada = venda.status === STATUS_VENDA.CANCELADA
  const contasComLink = usuario.perfil === ACCESS_PROFILES.ADMIN

  const abrirCancelamento = () => {
    setErro(null)
    setErroDoModal(null)
    setVezDoModal((vez) => vez + 1)
    setCancelando(true)
  }

  const cancelarVenda = async (motivo) => {
    setErroDoModal(null)
    try {
      await cancelar.mutateAsync({ id: venda.id, versao: venda.versao, motivo })
      setCancelando(false)
      aoAnunciar('Venda cancelada.')
    } catch (falha) {
      const descricao = descreverErroDaVenda(falha)
      if (descricao.recarregar || descricao.linkEmpresa || descricao.acessoNegado) {
        setCancelando(false)
        setErro(descricao)
      } else {
        // Ex.: SALE_HAS_PAID_RECEIVABLES: o modal permanece aberto com a mensagem de negócio.
        setErroDoModal(descricao.mensagem)
      }
    }
  }

  return (
    <>
      <title>{`Venda nº ${venda.numero} · MeuNegócio360`}</title>
      <h1 className="d-flex flex-wrap align-items-center gap-3">
        Venda nº {venda.numero} <StatusDaVendaBadge status={venda.status} />
      </h1>

      {erro && (
        <ErrorAlert
          {...(erro.recarregar ? { acao: 'Recarregar dados', aoAcionar: aoRecarregar } : {})}
        >
          {erro.mensagem}
          {erro.linkEmpresa && (
            <>
              {' '}
              <Link to="/empresa">Ir para a empresa</Link>
            </>
          )}
        </ErrorAlert>
      )}

      {cancelada && (
        <Alert variant="warning" role="status">
          Venda cancelada em {formatarDataHora(venda.canceladaEm, fuso)} por{' '}
          {venda.canceladaPor?.nome}. Motivo: {venda.motivoCancelamento}.
        </Alert>
      )}

      <dl className="row mt-4">
        <dt className="col-sm-3">Cliente</dt>
        <dd className="col-sm-9">
          {venda.cliente.nome}
          {venda.cliente.documento && (
            <span className="d-block small">
              {formatarDocumento(undefined, venda.cliente.documento)}
            </span>
          )}
        </dd>
        <dt className="col-sm-3">Data da venda</dt>
        <dd className="col-sm-9">{formatarData(venda.dataVenda)}</dd>
        {venda.observacao && (
          <>
            <dt className="col-sm-3">Observação</dt>
            <dd className="col-sm-9">{venda.observacao}</dd>
          </>
        )}
      </dl>

      <h2 className="h4">Itens</h2>
      <Table responsive className="align-middle">
        <caption className="visually-hidden">Itens da venda</caption>
        <thead>
          <tr>
            <th scope="col">Item</th>
            <th scope="col" className="text-end">
              Quantidade
            </th>
            <th scope="col" className="text-end">
              Preço unitário
            </th>
            <th scope="col" className="text-end">
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          {venda.itens.map((item) => (
            <tr key={item.id}>
              <th scope="row" className="fw-semibold">
                {item.nome}
                <span className="d-block small fw-normal">
                  {[item.codigo, item.tipo === 'PRODUTO' ? 'Produto' : 'Serviço']
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </th>
              <td className="text-end">
                {quantidadeDeDecimal(item.quantidade)} {item.unidade}
              </td>
              <td className="text-end">{formatarDecimalDaApi(item.precoUnitario)}</td>
              <td className="text-end">{formatarDecimalDaApi(item.total)}</td>
            </tr>
          ))}
        </tbody>
      </Table>
      <p className="text-end fs-5">
        Total da venda:{' '}
        <strong className={cancelada ? 'mn-valor-cancelado' : undefined}>
          {formatarDecimalDaApi(venda.total)}
        </strong>
      </p>

      <h2 className="h4 mt-4">Contas a receber geradas</h2>
      {venda.contasReceber.length === 0 ? (
        <p>Nenhuma conta a receber foi gerada para esta venda.</p>
      ) : (
        <Table responsive>
          <caption className="visually-hidden">Contas a receber da venda</caption>
          <thead>
            <tr>
              <th scope="col">Parcela</th>
              <th scope="col">Vencimento</th>
              <th scope="col" className="text-end">
                Valor
              </th>
            </tr>
          </thead>
          <tbody>
            {venda.contasReceber.map((conta) => {
              const rotulo = `${conta.parcela}/${conta.totalParcelas}`
              return (
                <tr key={conta.id}>
                  <th scope="row">
                    {contasComLink ? (
                      <Link to={`/contas-receber/${conta.id}`}>{rotulo}</Link>
                    ) : (
                      rotulo
                    )}
                  </th>
                  <td>{formatarData(conta.vencimento)}</td>
                  <td className="text-end">{formatarDecimalDaApi(conta.valor)}</td>
                </tr>
              )
            })}
          </tbody>
        </Table>
      )}

      <h2 className="h4 mt-4">Histórico</h2>
      <ul className="list-unstyled">
        {venda.historico.map((evento) => (
          <li key={`${evento.acao}-${evento.ocorridoEm}`} className="mb-1">
            {ROTULO_ACAO[evento.acao] ?? evento.acao} por {evento.usuario} em{' '}
            {formatarDataHora(evento.ocorridoEm, fuso)}
            {evento.detalhe ? `: ${evento.detalhe}` : ''}
          </li>
        ))}
      </ul>

      <div className="d-flex flex-wrap gap-2 mt-4">
        {confirmada && (
          <Button type="button" variant="outline-danger" onClick={abrirCancelamento}>
            Cancelar venda
          </Button>
        )}
        <Link to="/vendas" className="btn btn-outline-dark">
          Voltar para as vendas
        </Link>
      </div>

      <CancelarVendaModal
        key={vezDoModal}
        aberto={cancelando}
        cancelando={cancelar.isPending}
        erro={erroDoModal}
        aoConfirmar={cancelarVenda}
        aoCancelar={() => setCancelando(false)}
      />
    </>
  )
}
