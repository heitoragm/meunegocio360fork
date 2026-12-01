import Form from 'react-bootstrap/Form'

/**
 * Campo de formulário com rótulo visível, ajuda e mensagem de erro ligadas por aria-describedby e
 * aria-invalid (RNF-FE-21). `children(props)` recebe as propriedades a repassar ao controle. A
 * mensagem é exibida sempre que há erro, também quando o controle está dentro de um InputGroup.
 */
export function Campo({ prefixo, id, rotulo, erro, ajuda, className = 'mb-3', children }) {
  const idControle = `${prefixo}-${id}`
  const idErro = `${idControle}-erro`
  const idAjuda = `${idControle}-ajuda`
  const descricao = [ajuda && idAjuda, erro && idErro].filter(Boolean).join(' ') || undefined
  return (
    <Form.Group className={className} controlId={idControle}>
      <Form.Label>{rotulo}</Form.Label>
      {children({
        isInvalid: Boolean(erro),
        'aria-invalid': Boolean(erro),
        'aria-describedby': descricao,
      })}
      {ajuda && <Form.Text id={idAjuda}>{ajuda}</Form.Text>}
      <Form.Control.Feedback type="invalid" id={idErro} className={erro ? 'd-block' : undefined}>
        {erro?.message}
      </Form.Control.Feedback>
    </Form.Group>
  )
}
