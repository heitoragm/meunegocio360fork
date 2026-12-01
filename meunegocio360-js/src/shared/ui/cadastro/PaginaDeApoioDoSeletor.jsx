import { useState } from 'react'
import Button from 'react-bootstrap/Button'
import Card from 'react-bootstrap/Card'
import Container from 'react-bootstrap/Container'
import { formatarDocumento } from '../../lib/documento'

/**
 * Página de apoio para verificar um seletor enquanto nenhuma tela o consome (/dev/cliente-select,
 * /dev/fornecedor-select, /dev/item-select). Cada feature a registra somente em desenvolvimento
 * (import.meta.env.DEV). `children(valor, aoMudar)` renderiza o seletor público da feature e
 * `descrever(valor)` resume o que foi selecionado (padrão: nome e documento).
 */
export function PaginaDeApoioDoSeletor({
  titulo,
  descricao,
  descrever = descreverPessoa,
  children,
}) {
  const [selecionado, setSelecionado] = useState(null)

  return (
    <Container className="py-5 mn-conteudo-medio">
      <title>{`${titulo} (desenvolvimento) · MeuNegócio360`}</title>
      <h1>{titulo}</h1>
      <p className="text-body-secondary">{descricao}</p>
      <Card className="mt-3">
        <Card.Body className="p-4">
          {children(selecionado, setSelecionado)}
          <h2 className="h5 mt-4">Selecionado</h2>
          <p aria-live="polite">
            {selecionado ? `${descrever(selecionado)} (id ${selecionado.id})` : 'Nada selecionado.'}
          </p>
          <Button
            variant="outline-dark"
            onClick={() => setSelecionado(null)}
            disabled={!selecionado}
          >
            Limpar seleção
          </Button>
        </Card.Body>
      </Card>
    </Container>
  )
}

function descreverPessoa(selecionado) {
  return `${selecionado.nome} — ${formatarDocumento(null, selecionado.documento)}`
}
