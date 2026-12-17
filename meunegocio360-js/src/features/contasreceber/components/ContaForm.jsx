import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef, useState } from 'react'
import Button from 'react-bootstrap/Button'
import Col from 'react-bootstrap/Col'
import Form from 'react-bootstrap/Form'
import InputGroup from 'react-bootstrap/InputGroup'
import Row from 'react-bootstrap/Row'
import Spinner from 'react-bootstrap/Spinner'
import { Controller, useForm } from 'react-hook-form'
import { Link, useBlocker, useNavigate } from 'react-router'
import { ApiError } from '../../../shared/lib/http'
import { capitalizar } from '../../../shared/lib/mensagens'
import { mascararMoeda, normalizarMoeda } from '../../../shared/lib/moeda'
import { ConfirmModal } from '../../../shared/ui/ConfirmModal'
import { ClienteSelect } from '../../clientes'
import { useEmpresa } from '../../empresa'
import { contaSchema, ehDeVenda, valoresDoFormularioDeConta, valoresVaziosDaConta } from '../contas'
import { campoDoFormulario, descreverErroDaConta, MENSAGEM_CLIENTE_INVALIDO } from '../erros'
import { useAtualizarConta, useLancarConta } from '../hooks/useContasReceber'
import { AlertaDaConta } from './AlertaDaConta'

/**
 * Formulário de lançamento manual e de edição da conta (RF-FE-008). Em conta de venda, cliente e
 * valor ficam desabilitados (RN-09): só descrição e vencimento mudam. O valor vai como decimal em
 * string e `versao` vai junto no PUT. Em caso de erro nada digitado é perdido: "Recarregar dados"
 * só descarta o que foi digitado se a pessoa escolher.
 */
export function ContaForm({ conta, aoRecarregar, aoCancelar }) {
  const navigate = useNavigate()
  const { empresa } = useEmpresa()
  const [base, setBase] = useState(conta ?? null)
  const [erro, setErro] = useState(null)
  const ignorarBloqueio = useRef(false)
  const lancar = useLancarConta()
  const atualizar = useAtualizarConta()
  const deVenda = Boolean(base && ehDeVenda(base))

  const {
    register,
    control,
    handleSubmit,
    setError,
    setFocus,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(contaSchema),
    defaultValues: conta
      ? valoresDoFormularioDeConta(conta)
      : valoresVaziosDaConta(empresa?.fusoHorario),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    shouldFocusError: true,
  })
  const bloqueado = isSubmitting || lancar.isPending || atualizar.isPending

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

  const aplicarErroDeCampo = (falha) => {
    if (!(falha instanceof ApiError)) return false
    if (falha.code === 'CUSTOMER_INVALID') {
      setError('cliente', { type: 'server', message: MENSAGEM_CLIENTE_INVALIDO })
      setFocus('cliente')
      return true
    }
    if (falha.code === 'VALIDATION_ERROR') {
      const marcados = (falha.errors ?? [])
        .map((e) => ({ campo: campoDoFormulario(e.field), mensagem: e.message }))
        .filter((e) => e.campo)
      if (marcados.length === 0) return false
      marcados.forEach(({ campo, mensagem }) =>
        setError(campo, { type: 'server', message: capitalizar(mensagem) }),
      )
      setFocus(marcados[0].campo)
      return true
    }
    return false
  }

  const salvar = (e) =>
    handleSubmit(async (dados) => {
      setErro(null)
      try {
        if (base) {
          await atualizar.mutateAsync({ id: base.id, dados: { ...dados, versao: base.versao } })
        } else {
          await lancar.mutateAsync(dados)
        }
        ignorarBloqueio.current = true
        navigate('/contas-receber', {
          state: { aviso: base ? 'Conta atualizada com sucesso.' : 'Conta lançada com sucesso.' },
        })
      } catch (falha) {
        if (!aplicarErroDeCampo(falha)) setErro(descreverErroDaConta(falha))
      }
    })(e)

  const recarregar = async () => {
    const atual = await aoRecarregar?.()
    if (atual) {
      setBase(atual)
      reset(valoresDoFormularioDeConta(atual))
      setErro(null)
    }
  }

  const rotuloDeSalvar = base ? 'Salvar alterações' : 'Lançar conta'

  return (
    <Form noValidate onSubmit={salvar}>
      {erro && <AlertaDaConta erro={erro} aoRecarregar={recarregar} />}
      {deVenda && (
        <p className="alert alert-info" role="note">
          Estes dados vêm da venda nº {base.venda?.numero}. O cliente e o valor não mudam aqui; você
          pode alterar a descrição e o vencimento.
        </p>
      )}

      <Row>
        <Col md={8}>
          <Controller
            name="cliente"
            control={control}
            render={({ field }) => (
              <>
                <ClienteSelect
                  id="conta-cliente"
                  label="Cliente"
                  value={field.value}
                  onChange={field.onChange}
                  invalid={Boolean(errors.cliente)}
                  aria-describedby={errors.cliente ? 'conta-cliente-erro' : undefined}
                  disabled={bloqueado || deVenda}
                />
                {errors.cliente && (
                  <div className="invalid-feedback d-block mb-3" id="conta-cliente-erro">
                    {errors.cliente.message}
                  </div>
                )}
              </>
            )}
          />
        </Col>
        <Col md={4}>
          <Form.Group className="mb-3" controlId="conta-vencimento">
            <Form.Label>Vencimento</Form.Label>
            <Form.Control
              type="date"
              isInvalid={Boolean(errors.vencimento)}
              aria-invalid={Boolean(errors.vencimento)}
              aria-describedby={errors.vencimento ? 'conta-vencimento-erro' : undefined}
              disabled={bloqueado}
              {...register('vencimento')}
            />
            <Form.Control.Feedback
              type="invalid"
              id="conta-vencimento-erro"
              className={errors.vencimento ? 'd-block' : undefined}
            >
              {errors.vencimento?.message}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>
      </Row>

      <Row>
        <Col md={8}>
          <Form.Group className="mb-3" controlId="conta-descricao">
            <Form.Label>Descrição</Form.Label>
            <Form.Control
              type="text"
              maxLength={200}
              autoComplete="off"
              isInvalid={Boolean(errors.descricao)}
              aria-invalid={Boolean(errors.descricao)}
              aria-describedby={errors.descricao ? 'conta-descricao-erro' : undefined}
              disabled={bloqueado}
              {...register('descricao')}
            />
            <Form.Control.Feedback
              type="invalid"
              id="conta-descricao-erro"
              className={errors.descricao ? 'd-block' : undefined}
            >
              {errors.descricao?.message}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>
        <Col md={4}>
          <Controller
            name="valor"
            control={control}
            render={({ field }) => (
              <Form.Group className="mb-3" controlId="conta-valor">
                <Form.Label>Valor (R$)</Form.Label>
                <InputGroup hasValidation>
                  <InputGroup.Text aria-hidden="true">R$</InputGroup.Text>
                  <Form.Control
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder="0,00"
                    isInvalid={Boolean(errors.valor)}
                    aria-invalid={Boolean(errors.valor)}
                    aria-describedby={errors.valor ? 'conta-valor-erro' : undefined}
                    disabled={bloqueado || deVenda}
                    {...field}
                    onChange={(e) => field.onChange(mascararMoeda(e.target.value))}
                    onBlur={() => {
                      field.onChange(normalizarMoeda(field.value))
                      field.onBlur()
                    }}
                  />
                </InputGroup>
                <div
                  className={`invalid-feedback${errors.valor ? ' d-block' : ''}`}
                  id="conta-valor-erro"
                >
                  {errors.valor?.message}
                </div>
              </Form.Group>
            )}
          />
        </Col>
      </Row>

      <div className="d-flex flex-wrap gap-2 mt-3">
        <Button type="submit" variant="primary" disabled={bloqueado}>
          {bloqueado && (
            <Spinner as="span" animation="border" size="sm" aria-hidden="true" className="me-2" />
          )}
          {rotuloDeSalvar}
        </Button>
        {aoCancelar ? (
          <Button type="button" variant="outline-dark" onClick={aoCancelar} disabled={bloqueado}>
            Cancelar
          </Button>
        ) : (
          <Link to="/contas-receber" className="btn btn-outline-dark">
            Cancelar
          </Link>
        )}
      </div>

      <ConfirmModal
        aberto={bloqueio.state === 'blocked'}
        titulo="Descartar alterações?"
        textoConfirmar="Descartar e sair"
        aoConfirmar={() => bloqueio.proceed?.()}
        aoCancelar={() => bloqueio.reset?.()}
      >
        <p className="mb-0">
          Há alterações não salvas nesta conta. Se sair agora, elas serão perdidas.
        </p>
      </ConfirmModal>
    </Form>
  )
}
