import Card from 'react-bootstrap/Card'
import Container from 'react-bootstrap/Container'
import { ContaForm } from '../components/ContaForm'

/** Lançamento manual (RF-FE-008, rota /contas-receber/nova). */
export default function NovaContaPage() {
  return (
    <Container className="py-5">
      <title>Nova conta a receber · MeuNegócio360</title>
      <h1>Nova conta a receber</h1>
      <Card className="mt-3">
        <Card.Body className="p-4">
          <ContaForm />
        </Card.Body>
      </Card>
    </Container>
  )
}
