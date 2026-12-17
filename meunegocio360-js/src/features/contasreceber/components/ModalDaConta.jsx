import { useRef, useState } from 'react'
import Form from 'react-bootstrap/Form'
import { hojeNoFuso, formatarData } from '../../../shared/lib/datas'
import { formatarDecimalDaApi } from '../../../shared/lib/money'
import { capitalizar } from '../../../shared/lib/mensagens'
import { ApiError } from '../../../shared/lib/http'
import { ConfirmModal } from '../../../shared/ui/ConfirmModal'
import { useEmpresa } from '../../empresa'
import { ACAO, LIMITE_DO_MOTIVO } from '../contas'
import { descreverErroDaConta } from '../erros'
import { useBaixarConta, useCancelarConta, useEstornarBaixa } from '../hooks/useContasReceber'

const TEXTOS = Object.freeze({
  [ACAO.BAIXA]: {
    titulo: 'Dar baixa',
    confirmar: 'Confirmar pagamento',
    variante: 'primary',
    sucesso: 'Pagamento registrado. Entrada lançada no fluxo de caixa.',
  },
  [ACAO.ESTORNO]: {
    titulo: 'Estornar baixa',
    confirmar: 'Estornar baixa',
    variante: 'danger',
    sucesso: 'Baixa estornada. A conta voltou a ficar em aberto.',
  },
  [ACAO.CANCELAMENTO]: {
    titulo: 'Cancelar conta',
    confirmar: 'Cancelar conta',
    variante: 'danger',
    sucesso: 'Conta cancelada.',
  },
})

/**
 * Modais de baixa, estorno e cancelamento (RF-FE-008). O pai troca a `key` a cada abertura, para
 * os campos começarem do zero. Erros de campo (ex.: data futura) ficam no modal; conflito de
 * versão, mudança de situação e afins fecham o modal e viram alerta da tela, com "Recarregar
 * dados"; falha de rede mantém o modal aberto, sem perder o que foi digitado.
 */
export function ModalDaConta({ aberto, tipo, conta, aoConcluir, aoFalhar, aoCancelar, aoFechado }) {
  const { empresa } = useEmpresa()
  const hoje = hojeNoFuso(empresa?.fusoHorario)
  const baixar = useBaixarConta()
  const estornar = useEstornarBaixa()
  const cancelar = useCancelarConta()
  const [data, setData] = useState(hoje)
  const [motivo, setMotivo] = useState('')
  const [tocado, setTocado] = useState(false)
  const [erroDeCampo, setErroDeCampo] = useState(null)
  const [erroGeral, setErroGeral] = useState(null)
  const enviando = useRef(false)
  const campo = useRef(null)

  const textos = TEXTOS[tipo]
  const ehBaixa = tipo === ACAO.BAIXA
  const mutacao = { [ACAO.BAIXA]: baixar, [ACAO.ESTORNO]: estornar, [ACAO.CANCELAMENTO]: cancelar }[
    tipo
  ]
  const tamanho = motivo.trim().length
  const mensagemDoCampo = ehBaixa
    ? (erroDeCampo ??
      (tocado && !data ? 'Informe a data do pagamento.' : null) ??
      (tocado && data > hoje ? 'A data do pagamento não pode ser futura.' : null))
    : (erroDeCampo ??
      (tocado && tamanho < LIMITE_DO_MOTIVO.minimo
        ? 'Informe o motivo, com ao menos 5 caracteres.'
        : null))

  const confirmar = async () => {
    if (enviando.current) return
    setTocado(true)
    setErroGeral(null)
    const invalido = ehBaixa ? !data || data > hoje : tamanho < LIMITE_DO_MOTIVO.minimo
    if (invalido) {
      campo.current?.focus()
      return
    }
    enviando.current = true
    setErroDeCampo(null)
    try {
      await mutacao.mutateAsync({
        id: conta.id,
        versao: conta.versao,
        ...(ehBaixa ? { dataPagamento: data } : { motivo: motivo.trim() }),
      })
      aoConcluir(textos.sucesso)
    } catch (falha) {
      const deCampo =
        falha instanceof ApiError &&
        falha.code === 'VALIDATION_ERROR' &&
        falha.errors?.find((e) => ['dataPagamento', 'motivo'].includes(e.field))
      if (deCampo) {
        setErroDeCampo(capitalizar(deCampo.message))
        campo.current?.focus()
      } else {
        const descricao = descreverErroDaConta(falha)
        if (descricao.falhaGenerica) {
          setErroGeral(descricao.mensagem)
        } else {
          aoFalhar(descricao)
        }
      }
    } finally {
      enviando.current = false
    }
  }

  return (
    <ConfirmModal
      aberto={aberto}
      titulo={textos.titulo}
      textoConfirmar={textos.confirmar}
      textoCancelar="Voltar"
      varianteConfirmar={textos.variante}
      confirmando={mutacao.isPending}
      aoConfirmar={confirmar}
      aoCancelar={aoCancelar}
      aoFechado={aoFechado}
    >
      {tipo === ACAO.BAIXA && (
        <>
          <p className="mb-1">
            <strong>{conta.cliente.nome}</strong>
          </p>
          <p className="mb-1">{conta.descricao}</p>
          <p className="mb-3">
            Valor: <strong>{formatarDecimalDaApi(conta.valor)}</strong> · Vencimento:{' '}
            {formatarData(conta.vencimento)}
          </p>
        </>
      )}
      {tipo === ACAO.ESTORNO && (
        <p>
          A conta voltará a ficar em aberto e será lançada uma saída de estorno no fluxo de caixa.
        </p>
      )}
      {tipo === ACAO.CANCELAMENTO && (
        <p>
          <strong>{conta.descricao}</strong>
          <br />
          Esta ação não pode ser desfeita.
        </p>
      )}
      {erroGeral && (
        <div role="alert" className="alert alert-danger">
          {erroGeral}
        </div>
      )}
      <Form noValidate onSubmit={(e) => e.preventDefault()}>
        {ehBaixa ? (
          <Form.Group controlId="conta-data-pagamento">
            <Form.Label>Data do pagamento</Form.Label>
            <Form.Control
              ref={campo}
              type="date"
              value={data}
              max={hoje}
              isInvalid={Boolean(mensagemDoCampo)}
              aria-invalid={Boolean(mensagemDoCampo)}
              aria-describedby="conta-data-pagamento-erro"
              onChange={(e) => {
                setData(e.target.value)
                setErroDeCampo(null)
              }}
              onBlur={() => setTocado(true)}
            />
            <Form.Control.Feedback
              type="invalid"
              id="conta-data-pagamento-erro"
              className={mensagemDoCampo ? 'd-block' : undefined}
            >
              {mensagemDoCampo}
            </Form.Control.Feedback>
            <Form.Text as="p" className="mt-3 mb-0">
              Será lançada uma entrada de {formatarDecimalDaApi(conta.valor)} no fluxo de caixa.
            </Form.Text>
          </Form.Group>
        ) : (
          <Form.Group controlId="conta-motivo">
            <Form.Label>Motivo</Form.Label>
            <Form.Control
              ref={campo}
              as="textarea"
              rows={3}
              maxLength={LIMITE_DO_MOTIVO.maximo}
              value={motivo}
              isInvalid={Boolean(mensagemDoCampo)}
              aria-invalid={Boolean(mensagemDoCampo)}
              aria-describedby="conta-motivo-ajuda conta-motivo-erro"
              onChange={(e) => {
                setMotivo(e.target.value)
                setErroDeCampo(null)
              }}
              onBlur={() => setTocado(true)}
            />
            <Form.Text id="conta-motivo-ajuda">
              {tamanho} de {LIMITE_DO_MOTIVO.maximo} caracteres (mínimo {LIMITE_DO_MOTIVO.minimo}).
            </Form.Text>
            <Form.Control.Feedback
              type="invalid"
              id="conta-motivo-erro"
              className={mensagemDoCampo ? 'd-block' : undefined}
            >
              {mensagemDoCampo}
            </Form.Control.Feedback>
          </Form.Group>
        )}
      </Form>
    </ConfirmModal>
  )
}
