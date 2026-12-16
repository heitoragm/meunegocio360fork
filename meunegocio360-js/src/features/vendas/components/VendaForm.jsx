import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef, useState } from 'react'
import Button from 'react-bootstrap/Button'
import Col from 'react-bootstrap/Col'
import Form from 'react-bootstrap/Form'
import InputGroup from 'react-bootstrap/InputGroup'
import Row from 'react-bootstrap/Row'
import Spinner from 'react-bootstrap/Spinner'
import Table from 'react-bootstrap/Table'
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form'
import { Link, useBlocker, useLocation, useNavigate } from 'react-router'
import { ApiError } from '../../../shared/lib/http'
import { capitalizar } from '../../../shared/lib/mensagens'
import { mascararMoeda, normalizarMoeda } from '../../../shared/lib/moeda'
import {
  formatarCentavos,
  mascararQuantidade,
  somarTotais,
  totalDaLinha,
} from '../../../shared/lib/money'
import { ConfirmModal } from '../../../shared/ui/ConfirmModal'
import { ErrorAlert } from '../../../shared/ui/ErrorAlert'
import { ItemCatalogoSelect } from '../../catalogo'
import { ClienteSelect } from '../../clientes'
import { useEmpresa } from '../../empresa'
import { campoDoFormulario, descreverErroDaVenda } from '../erros'
import { MENSAGEM_CLIENTE_INVALIDO, MENSAGEM_ITEM_INVALIDO, MENSAGEM_SEM_ITENS } from '../erros'
import {
  useAtualizarVenda,
  useConfirmarVenda,
  useCriarVenda,
  useExcluirVenda,
} from '../hooks/useVendas'
import {
  LIMITE_DA_OBSERVACAO,
  linhaDoItem,
  valoresDoFormularioDeVenda,
  valoresVaziosDaVenda,
  vendaSchema,
} from '../vendas'
import { ConfirmarVendaModal } from './ConfirmarVendaModal'
import { TotalDaVenda } from './TotalDaVenda'

const ROTULO_TIPO = Object.freeze({ PRODUTO: 'Produto', SERVICO: 'Serviço' })

/**
 * Formulário do rascunho de venda (RF-FE-007): cliente, data, observação e a tabela editável de
 * itens, com o total derivado dos valores digitados (nunca guardado em outro estado). Salva,
 * exclui e confirma o rascunho. `venda` é o rascunho já gravado (edição); sem ele, é uma venda nova.
 * O total mostrado é só uma prévia: depois de salvar, vale o que o servidor devolveu (RN-04).
 */
export function VendaForm({ venda, aoRecarregar, aoAnunciar }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { empresa } = useEmpresa()
  const [base, setBase] = useState(venda ?? null)
  const [erro, setErro] = useState(null)
  const [ocupado, setOcupado] = useState(false)
  const [confirmando, setConfirmando] = useState(Boolean(location.state?.abrirConfirmacao))
  const [vezDoModal, setVezDoModal] = useState(0)
  const [excluindo, setExcluindo] = useState(false)
  const [vezDoSeletor, setVezDoSeletor] = useState(0)
  const ignorarBloqueio = useRef(false)
  const focarNovaLinha = useRef(false)
  const criar = useCriarVenda()
  const atualizar = useAtualizarVenda()
  const confirmar = useConfirmarVenda()
  const excluir = useExcluirVenda()

  const {
    register,
    control,
    handleSubmit,
    setError,
    setFocus,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(vendaSchema),
    defaultValues: venda
      ? valoresDoFormularioDeVenda(venda)
      : valoresVaziosDaVenda(empresa?.fusoHorario),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    shouldFocusError: true,
  })
  const { fields, append, remove } = useFieldArray({ control, name: 'itens' })
  const itens = useWatch({ control, name: 'itens' }) ?? []
  const observacao = useWatch({ control, name: 'observacao' }) ?? ''
  const dataVenda = useWatch({ control, name: 'dataVenda' })
  const totaisDasLinhas = itens.map((linha) => totalDaLinha(linha.quantidade, linha.preco))
  const total = somarTotais(totaisDasLinhas)
  const bloqueado = ocupado || isSubmitting

  // Alterações não salvas: aviso ao fechar a aba (beforeunload) e na navegação interna (useBlocker).
  useEffect(() => {
    if (!isDirty) return undefined
    const avisar = (e) => {
      if (!ignorarBloqueio.current) e.preventDefault()
    }
    window.addEventListener('beforeunload', avisar)
    return () => window.removeEventListener('beforeunload', avisar)
  }, [isDirty])
  const bloqueio = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isDirty && !ignorarBloqueio.current && currentLocation.pathname !== nextLocation.pathname,
  )

  // Depois de escolher um item, o foco vai para a quantidade da nova linha.
  useEffect(() => {
    if (focarNovaLinha.current) {
      focarNovaLinha.current = false
      setFocus(`itens.${fields.length - 1}.quantidade`)
    }
  }, [fields.length, setFocus])

  const adicionarItem = (item) => {
    if (!item) return
    focarNovaLinha.current = true
    append(linhaDoItem(item))
    setVezDoSeletor((vez) => vez + 1)
  }

  const persistir = (dados) =>
    base
      ? atualizar.mutateAsync({ id: base.id, dados: { ...dados, versao: base.versao } })
      : criar.mutateAsync(dados)

  /** Marca nos campos o que o servidor recusou; `true` quando tratou o erro. */
  const aplicarErroDeCampo = (falha) => {
    if (!(falha instanceof ApiError)) return false
    if (falha.code === 'CUSTOMER_INVALID') {
      setError('cliente', { type: 'server', message: MENSAGEM_CLIENTE_INVALIDO })
      setFocus('cliente')
      return true
    }
    if (falha.code === 'ITEM_INVALID' || falha.code === 'VALIDATION_ERROR') {
      const marcados = falha.errors
        .map((e) => ({ campo: campoDoFormulario(e.field), mensagem: e.message }))
        .filter((e) => e.campo)
      if (marcados.length === 0) return false
      marcados.forEach(({ campo, mensagem }) =>
        setError(campo, {
          type: 'server',
          message: falha.code === 'ITEM_INVALID' ? MENSAGEM_ITEM_INVALIDO : capitalizar(mensagem),
        }),
      )
      const primeiro = marcados[0].campo
      // O erro de item inativo fica na linha: o foco vai à quantidade dela.
      setFocus(
        primeiro.endsWith('itemCatalogoId')
          ? primeiro.replace('itemCatalogoId', 'quantidade')
          : primeiro,
      )
      return true
    }
    return false
  }

  const tratarErro = (falha) => {
    setConfirmando(false)
    if (aplicarErroDeCampo(falha)) return
    const descricao = descreverErroDaVenda(falha)
    setErro({ ...descricao, recarregar: descricao.recarregar && Boolean(base) })
  }

  /** Grava o rascunho e, na criação, passa para /vendas/:id (a venda já existe, id definitivo). */
  const concluirSalvamento = (salva, { abrirConfirmacao = false } = {}) => {
    if (!base) {
      ignorarBloqueio.current = true
      navigate(`/vendas/${salva.id}`, {
        replace: true,
        state: { aviso: 'Rascunho salvo.', abrirConfirmacao },
      })
      return
    }
    setBase(salva)
    reset(valoresDoFormularioDeVenda(salva))
    aoAnunciar('Rascunho salvo.')
    if (abrirConfirmacao) abrirModalDeConfirmacao()
  }

  const abrirModalDeConfirmacao = () => {
    setVezDoModal((vez) => vez + 1)
    setConfirmando(true)
  }

  const salvar = (e) =>
    handleSubmit(async (dados) => {
      setErro(null)
      setOcupado(true)
      try {
        concluirSalvamento(await persistir(dados))
      } catch (falha) {
        tratarErro(falha)
      } finally {
        setOcupado(false)
      }
    })(e)

  const pedirConfirmacao = (e) =>
    handleSubmit(async (dados) => {
      if (dados.itens.length === 0) {
        setErro({ mensagem: MENSAGEM_SEM_ITENS })
        return
      }
      setErro(null)
      if (base && !isDirty) {
        abrirModalDeConfirmacao()
        return
      }
      setOcupado(true)
      try {
        concluirSalvamento(await persistir(dados), { abrirConfirmacao: true })
      } catch (falha) {
        tratarErro(falha)
      } finally {
        setOcupado(false)
      }
    })(e)

  const confirmarVenda = async ({ parcelas, primeiroVencimento }) => {
    setErro(null)
    try {
      const confirmada = await confirmar.mutateAsync({
        id: base.id,
        versao: base.versao,
        parcelas,
        primeiroVencimento,
      })
      ignorarBloqueio.current = true
      aoAnunciar(`Venda nº ${confirmada.numero} confirmada.`)
    } catch (falha) {
      tratarErro(falha)
    }
  }

  const excluirRascunho = async () => {
    setErro(null)
    try {
      await excluir.mutateAsync({ id: base.id })
      ignorarBloqueio.current = true
      navigate('/vendas', { state: { aviso: 'Rascunho excluído.' } })
    } catch (falha) {
      setExcluindo(false)
      tratarErro(falha)
    }
  }

  const recarregar = async () => {
    const atual = await aoRecarregar()
    if (atual) {
      setBase(atual)
      reset(valoresDoFormularioDeVenda(atual))
      setErro(null)
    }
  }

  return (
    <Form
      noValidate
      onSubmit={salvar}
      onKeyDown={(e) => {
        // Enter nas buscas de cliente e de item só escolhe a sugestão; nunca envia o formulário.
        if (e.key === 'Enter' && e.target.getAttribute('role') === 'combobox') e.preventDefault()
      }}
    >
      {erro && (
        <ErrorAlert
          {...(erro.recarregar ? { acao: 'Recarregar dados', aoAcionar: recarregar } : {})}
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

      <Row>
        <Col md={8}>
          <Controller
            name="cliente"
            control={control}
            render={({ field }) => (
              <>
                <ClienteSelect
                  id="venda-cliente"
                  label="Cliente"
                  value={field.value}
                  onChange={field.onChange}
                  invalid={Boolean(errors.cliente)}
                  aria-describedby={errors.cliente ? 'venda-cliente-erro' : undefined}
                  disabled={bloqueado}
                />
                {errors.cliente && (
                  <div className="invalid-feedback d-block mb-3" id="venda-cliente-erro">
                    {errors.cliente.message}
                  </div>
                )}
              </>
            )}
          />
        </Col>
        <Col md={4}>
          <Form.Group className="mb-3" controlId="venda-dataVenda">
            <Form.Label>Data da venda</Form.Label>
            <Form.Control
              type="date"
              isInvalid={Boolean(errors.dataVenda)}
              aria-invalid={Boolean(errors.dataVenda)}
              aria-describedby={errors.dataVenda ? 'venda-dataVenda-erro' : undefined}
              {...register('dataVenda')}
            />
            <Form.Control.Feedback
              type="invalid"
              id="venda-dataVenda-erro"
              className={errors.dataVenda ? 'd-block' : undefined}
            >
              {errors.dataVenda?.message}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>
      </Row>

      <Form.Group className="mb-4" controlId="venda-observacao">
        <Form.Label>Observação (opcional)</Form.Label>
        <Form.Control
          as="textarea"
          rows={2}
          maxLength={LIMITE_DA_OBSERVACAO}
          isInvalid={Boolean(errors.observacao)}
          aria-invalid={Boolean(errors.observacao)}
          aria-describedby={`venda-observacao-ajuda${errors.observacao ? ' venda-observacao-erro' : ''}`}
          {...register('observacao')}
        />
        <Form.Text id="venda-observacao-ajuda">
          {observacao.length} de {LIMITE_DA_OBSERVACAO} caracteres.
        </Form.Text>
        <Form.Control.Feedback
          type="invalid"
          id="venda-observacao-erro"
          className={errors.observacao ? 'd-block' : undefined}
        >
          {errors.observacao?.message}
        </Form.Control.Feedback>
      </Form.Group>

      <h2 className="h4">Itens</h2>
      <ItemCatalogoSelect
        key={`seletor-${vezDoSeletor}`}
        id="venda-item-novo"
        label="Adicionar produto ou serviço"
        value={null}
        onChange={adicionarItem}
        disabled={bloqueado}
      />
      {errors.itens?.message && (
        <div className="invalid-feedback d-block mb-3">{errors.itens.message}</div>
      )}

      {fields.length === 0 ? (
        <p className="text-body-secondary">Nenhum item adicionado.</p>
      ) : (
        <Table className="mn-itens-venda align-middle">
          <caption className="visually-hidden">Itens da venda</caption>
          <thead>
            <tr>
              <th scope="col">Item</th>
              <th scope="col">Quantidade</th>
              <th scope="col">Preço unitário (R$)</th>
              <th scope="col">Total (R$)</th>
              <th scope="col">Ação</th>
            </tr>
          </thead>
          <tbody>
            {fields.map((campo, i) => {
              const linha = errors.itens?.[i]
              const idBase = `venda-item-${i}`
              const totalDaLinhaEmCentavos = totaisDasLinhas[i]
              const descricaoQtd = [
                linha?.quantidade && `${idBase}-quantidade-erro`,
                linha?.itemCatalogoId && `${idBase}-item-erro`,
              ]
                .filter(Boolean)
                .join(' ')
              return (
                <tr key={campo.id}>
                  <td>
                    <span className="d-block fw-semibold">{campo.nome}</span>
                    <span className="d-block small">
                      {[campo.codigo, ROTULO_TIPO[campo.tipo]].filter(Boolean).join(' · ')}
                    </span>
                    {linha?.itemCatalogoId && (
                      <span className="invalid-feedback d-block" id={`${idBase}-item-erro`}>
                        {linha.itemCatalogoId.message}
                      </span>
                    )}
                  </td>
                  <td>
                    <span className="d-md-none small" aria-hidden="true">
                      Quantidade
                    </span>
                    <Controller
                      name={`itens.${i}.quantidade`}
                      control={control}
                      render={({ field }) => (
                        <Form.Control
                          type="text"
                          inputMode="decimal"
                          autoComplete="off"
                          aria-label={`Quantidade de ${campo.nome}`}
                          isInvalid={Boolean(linha?.quantidade || linha?.itemCatalogoId)}
                          aria-invalid={Boolean(linha?.quantidade || linha?.itemCatalogoId)}
                          aria-describedby={descricaoQtd || undefined}
                          disabled={bloqueado}
                          {...field}
                          onChange={(e) => field.onChange(mascararQuantidade(e.target.value))}
                        />
                      )}
                    />
                    {linha?.quantidade && (
                      <div className="invalid-feedback d-block" id={`${idBase}-quantidade-erro`}>
                        {linha.quantidade.message}
                      </div>
                    )}
                  </td>
                  <td>
                    <span className="d-md-none small" aria-hidden="true">
                      Preço unitário (R$)
                    </span>
                    <Controller
                      name={`itens.${i}.preco`}
                      control={control}
                      render={({ field }) => (
                        <InputGroup hasValidation>
                          <InputGroup.Text aria-hidden="true">R$</InputGroup.Text>
                          <Form.Control
                            type="text"
                            inputMode="decimal"
                            autoComplete="off"
                            placeholder="0,00"
                            aria-label={`Preço unitário de ${campo.nome}`}
                            isInvalid={Boolean(linha?.preco)}
                            aria-invalid={Boolean(linha?.preco)}
                            aria-describedby={linha?.preco ? `${idBase}-preco-erro` : undefined}
                            disabled={bloqueado}
                            {...field}
                            onChange={(e) => field.onChange(mascararMoeda(e.target.value))}
                            onBlur={() => {
                              field.onChange(normalizarMoeda(field.value))
                              field.onBlur()
                            }}
                          />
                        </InputGroup>
                      )}
                    />
                    {linha?.preco && (
                      <div className="invalid-feedback d-block" id={`${idBase}-preco-erro`}>
                        {linha.preco.message}
                      </div>
                    )}
                  </td>
                  <td>
                    <span className="d-md-none small" aria-hidden="true">
                      Total (R$){' '}
                    </span>
                    <span>
                      {totalDaLinhaEmCentavos == null
                        ? '—'
                        : formatarCentavos(totalDaLinhaEmCentavos)}
                    </span>
                  </td>
                  <td>
                    <Button
                      type="button"
                      variant="outline-dark"
                      onClick={() => remove(i)}
                      disabled={bloqueado}
                      aria-label={`Remover ${campo.nome}`}
                    >
                      Remover
                    </Button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </Table>
      )}

      <TotalDaVenda centavos={total} />

      <div className="d-flex flex-wrap gap-2 mt-4">
        <Button type="submit" variant="outline-dark" disabled={bloqueado}>
          {bloqueado && !confirmando && <Carregando />}
          {bloqueado && !confirmando ? 'Salvando…' : 'Salvar rascunho'}
        </Button>
        <Button type="button" variant="primary" onClick={pedirConfirmacao} disabled={bloqueado}>
          Confirmar venda
        </Button>
        {base && (
          <Button
            type="button"
            variant="outline-danger"
            onClick={() => setExcluindo(true)}
            disabled={bloqueado}
          >
            Excluir rascunho
          </Button>
        )}
        <Button
          type="button"
          variant="outline-dark"
          onClick={() => navigate('/vendas')}
          disabled={bloqueado}
        >
          Cancelar
        </Button>
      </div>

      {base && (
        <ConfirmarVendaModal
          key={`confirmacao-${vezDoModal}`}
          aberto={confirmando}
          dataVenda={base.dataVenda ?? dataVenda}
          confirmando={confirmar.isPending}
          aoConfirmar={confirmarVenda}
          aoCancelar={() => setConfirmando(false)}
        />
      )}

      <ConfirmModal
        aberto={excluindo}
        titulo="Excluir rascunho?"
        textoConfirmar="Excluir rascunho"
        confirmando={excluir.isPending}
        aoConfirmar={excluirRascunho}
        aoCancelar={() => setExcluindo(false)}
      >
        <p className="mb-0">O rascunho será excluído definitivamente.</p>
      </ConfirmModal>

      <ConfirmModal
        aberto={bloqueio.state === 'blocked'}
        titulo="Descartar alterações?"
        textoConfirmar="Descartar e sair"
        aoConfirmar={() => bloqueio.proceed?.()}
        aoCancelar={() => bloqueio.reset?.()}
      >
        <p className="mb-0">
          Há alterações não salvas nesta venda. Se sair agora, elas serão perdidas.
        </p>
      </ConfirmModal>
    </Form>
  )
}

function Carregando() {
  return <Spinner as="span" animation="border" size="sm" aria-hidden="true" className="me-2" />
}
