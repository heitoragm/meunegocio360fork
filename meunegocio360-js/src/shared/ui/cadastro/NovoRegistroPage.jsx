import { useState } from 'react'
import Card from 'react-bootstrap/Card'
import Container from 'react-bootstrap/Container'
import { useNavigate } from 'react-router'
import { useCadastrarRegistro } from '../../hooks/useCadastro'
import { AcessoNegado } from '../AcessoNegado'
import { PessoaForm } from './PessoaForm'

/**
 * Cadastro de um registro (rotas /clientes/novo, /fornecedores/novo, /catalogo/novo). `Formulario`
 * é o formulário do recurso (padrão: PessoaForm).
 */
export function NovoRegistroPage({ recurso, Formulario = PessoaForm }) {
  const { textos, rota } = recurso
  const navigate = useNavigate()
  const cadastrar = useCadastrarRegistro(recurso)
  const [acessoNegado, setAcessoNegado] = useState(false)

  if (acessoNegado) {
    return <AcessoNegado />
  }

  const salvar = async (dados) => {
    await cadastrar.mutateAsync(dados)
    navigate(rota, { state: { aviso: textos.cadastrado } })
  }

  return (
    <Container className="py-5 mn-conteudo-medio">
      <title>{`${textos.novo} · MeuNegócio360`}</title>
      <h1>{textos.novo}</h1>
      <Card className="mt-3">
        <Card.Body className="p-4">
          <Formulario
            recurso={recurso}
            textoEnviar={textos.cadastrar}
            aoEnviar={salvar}
            aoCancelar={() => navigate(rota)}
            aoNegarAcesso={() => setAcessoNegado(true)}
          />
        </Card.Body>
      </Card>
    </Container>
  )
}
