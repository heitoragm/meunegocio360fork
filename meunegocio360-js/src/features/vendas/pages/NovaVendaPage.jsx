import Card from 'react-bootstrap/Card'
import Container from 'react-bootstrap/Container'
import { VendaForm } from '../components/VendaForm'

/** Nova venda (RF-FE-007, rota /vendas/nova): formulário do rascunho. */
export default function NovaVendaPage() {
  return (
    <Container className="py-5">
      <title>Nova venda · MeuNegócio360</title>
      <h1>Nova venda</h1>
      <Card className="mt-3">
        <Card.Body className="p-4">
          <VendaForm aoAnunciar={() => {}} />
        </Card.Body>
      </Card>
    </Container>
  )
}
