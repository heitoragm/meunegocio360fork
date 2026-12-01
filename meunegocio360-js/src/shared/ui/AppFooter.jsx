import Button from 'react-bootstrap/Button'
import Col from 'react-bootstrap/Col'
import Container from 'react-bootstrap/Container'
import Row from 'react-bootstrap/Row'

/**
 * Rodapé da aplicação (RF-FE-006, "Rodapé"): conteúdo estático, sem dados da API nem recursos de
 * terceiros, com a cor `footer` do tema e texto no Cinza (5,5:1). "Voltar ao topo" rola ao topo
 * (instantâneo com prefers-reduced-motion) e leva o foco a `alvoDoFoco`, ou ao conteúdo principal
 * quando ele não existe (tela de login).
 */
export function AppFooter({ alvoDoFoco = 'marca-principal' }) {
  const ano = new Date().getFullYear()

  const voltarAoTopo = () => {
    const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, left: 0, behavior: reduzir ? 'instant' : 'smooth' })
    const alvo =
      document.getElementById(alvoDoFoco) ?? document.getElementById('conteudo-principal')
    alvo?.focus({ preventScroll: true })
  }

  return (
    <footer className="bg-footer text-body-secondary py-3 mt-auto">
      <Container>
        <Row className="align-items-center gy-2 text-center">
          <Col xs={12} md className="text-md-start">
            <p className="mb-0 fw-semibold">MeuNegócio360</p>
            <p className="mb-0 small">Gestão simples para o seu negócio.</p>
          </Col>
          <Col
            xs={12}
            md="auto"
            className="d-flex flex-column flex-md-row align-items-center justify-content-center gap-md-3"
          >
            <p className="mb-0 small">© {ano} MeuNegócio360</p>
            <Button variant="link" className="mn-voltar-ao-topo" onClick={voltarAoTopo}>
              Voltar ao topo
            </Button>
          </Col>
        </Row>
      </Container>
    </footer>
  )
}
