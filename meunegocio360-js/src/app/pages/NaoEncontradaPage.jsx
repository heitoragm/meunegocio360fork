import Container from 'react-bootstrap/Container'
import { Link } from 'react-router'

/** Rota inexistente, dentro do AppLayout (barra, main e rodapé vêm do layout, RF-FE-006). */
export default function NaoEncontradaPage() {
  return (
    <Container className="py-5">
      <title>Página não encontrada · MeuNegócio360</title>
      <h1>Página não encontrada</h1>
      <p>O endereço acessado não existe.</p>
      <Link to="/">Ir para a página inicial</Link>
    </Container>
  )
}
