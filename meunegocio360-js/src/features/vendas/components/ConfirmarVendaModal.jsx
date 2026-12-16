import { useRef, useState } from 'react'
import Col from 'react-bootstrap/Col'
import Form from 'react-bootstrap/Form'
import Row from 'react-bootstrap/Row'
import { formatarData } from '../../../shared/lib/datas'
import { ConfirmModal } from '../../../shared/ui/ConfirmModal'
import { MAXIMO_DE_PARCELAS } from '../vendas'

const OPCOES_DE_PARCELAS = Array.from({ length: MAXIMO_DE_PARCELAS }, (_, i) => i + 1)

/**
 * Condições de pagamento da confirmação (RF-FE-007, "Modal de confirmação"): parcelas de 1 a 12 e
 * primeiro vencimento, que não pode ser anterior à data da venda. O frontend NÃO calcula o valor
 * de cada parcela: depois de confirmar, mostra o que o servidor devolveu. O pai troca a `key` a
 * cada abertura, para o modal sempre começar com os valores padrão.
 */
export function ConfirmarVendaModal({
  aberto,
  dataVenda,
  confirmando,
  aoConfirmar,
  aoCancelar,
  aoFechado,
}) {
  const [parcelas, setParcelas] = useState('1')
  const [vencimento, setVencimento] = useState(dataVenda)
  const [erro, setErro] = useState(null)
  const campoVencimento = useRef(null)

  const quantidade = Number(parcelas)
  const erroDoVencimento =
    erro ??
    (vencimento && vencimento < dataVenda
      ? 'O primeiro vencimento não pode ser anterior à data da venda.'
      : null)

  const confirmar = () => {
    if (!vencimento) {
      setErro('Informe o primeiro vencimento.')
      campoVencimento.current?.focus()
      return
    }
    if (vencimento < dataVenda) {
      setErro('O primeiro vencimento não pode ser anterior à data da venda.')
      campoVencimento.current?.focus()
      return
    }
    aoConfirmar({ parcelas: quantidade, primeiroVencimento: vencimento })
  }

  return (
    <ConfirmModal
      aberto={aberto}
      titulo="Confirmar venda"
      textoConfirmar="Confirmar venda"
      textoCancelar="Voltar"
      varianteConfirmar="primary"
      confirmando={confirmando}
      aoConfirmar={confirmar}
      aoCancelar={aoCancelar}
      aoFechado={aoFechado}
    >
      <Form noValidate onSubmit={(e) => e.preventDefault()}>
        <Row>
          <Col xs={12} sm={5}>
            <Form.Group className="mb-3" controlId="confirmacao-parcelas">
              <Form.Label>Parcelas</Form.Label>
              <Form.Select value={parcelas} onChange={(e) => setParcelas(e.target.value)}>
                {OPCOES_DE_PARCELAS.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          </Col>
          <Col xs={12} sm={7}>
            <Form.Group className="mb-3" controlId="confirmacao-vencimento">
              <Form.Label>Primeiro vencimento</Form.Label>
              <Form.Control
                ref={campoVencimento}
                type="date"
                value={vencimento}
                min={dataVenda}
                isInvalid={Boolean(erroDoVencimento)}
                aria-invalid={Boolean(erroDoVencimento)}
                aria-describedby={erroDoVencimento ? 'confirmacao-vencimento-erro' : undefined}
                onChange={(e) => {
                  setVencimento(e.target.value)
                  setErro(null)
                }}
              />
              <Form.Control.Feedback
                type="invalid"
                id="confirmacao-vencimento-erro"
                className={erroDoVencimento ? 'd-block' : undefined}
              >
                {erroDoVencimento}
              </Form.Control.Feedback>
            </Form.Group>
          </Col>
        </Row>
      </Form>
      <p className="mb-0">
        A venda gerará {quantidade} {quantidade === 1 ? 'conta' : 'contas'} a receber, a primeira
        com vencimento em {vencimento ? formatarData(vencimento) : '—'}.
      </p>
    </ConfirmModal>
  )
}
