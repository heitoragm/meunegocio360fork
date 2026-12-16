import { useRef, useState } from 'react'
import Form from 'react-bootstrap/Form'
import { ConfirmModal } from '../../../shared/ui/ConfirmModal'
import { LIMITE_DO_MOTIVO } from '../vendas'

/**
 * Cancelamento de venda confirmada (RF-FE-007): explica a consequência e exige o motivo (5 a 300
 * caracteres). `erro` é uma mensagem de negócio do servidor (ex.: SALE_HAS_PAID_RECEIVABLES) e
 * mantém o modal aberto. O pai troca a `key` a cada abertura, para o motivo começar vazio.
 */
export function CancelarVendaModal({
  aberto,
  cancelando,
  erro,
  aoConfirmar,
  aoCancelar,
  aoFechado,
}) {
  const [motivo, setMotivo] = useState('')
  const [tocado, setTocado] = useState(false)
  const campo = useRef(null)
  const tamanho = motivo.trim().length
  const invalido = tamanho < LIMITE_DO_MOTIVO.minimo
  const mensagem = tocado && invalido ? 'Informe o motivo, com ao menos 5 caracteres.' : null

  const confirmar = () => {
    if (invalido) {
      setTocado(true)
      campo.current?.focus()
      return
    }
    aoConfirmar(motivo.trim())
  }

  return (
    <ConfirmModal
      aberto={aberto}
      titulo="Cancelar venda"
      textoConfirmar="Cancelar venda"
      textoCancelar="Voltar"
      confirmando={cancelando}
      aoConfirmar={confirmar}
      aoCancelar={aoCancelar}
      aoFechado={aoFechado}
    >
      <p>
        As contas a receber em aberto desta venda também serão canceladas. Esta ação não pode ser
        desfeita.
      </p>
      {erro && (
        <div role="alert" className="alert alert-danger">
          {erro}
        </div>
      )}
      <Form noValidate onSubmit={(e) => e.preventDefault()}>
        <Form.Group controlId="cancelamento-motivo">
          <Form.Label>Motivo</Form.Label>
          <Form.Control
            ref={campo}
            as="textarea"
            rows={3}
            maxLength={LIMITE_DO_MOTIVO.maximo}
            value={motivo}
            isInvalid={Boolean(mensagem)}
            aria-invalid={Boolean(mensagem)}
            aria-describedby="cancelamento-motivo-ajuda cancelamento-motivo-erro"
            onChange={(e) => setMotivo(e.target.value)}
            onBlur={() => setTocado(true)}
          />
          <Form.Text id="cancelamento-motivo-ajuda">
            {tamanho} de {LIMITE_DO_MOTIVO.maximo} caracteres (mínimo {LIMITE_DO_MOTIVO.minimo}).
          </Form.Text>
          <Form.Control.Feedback
            type="invalid"
            id="cancelamento-motivo-erro"
            className={mensagem ? 'd-block' : undefined}
          >
            {mensagem}
          </Form.Control.Feedback>
        </Form.Group>
      </Form>
    </ConfirmModal>
  )
}
