import { useState } from 'react'
import Card from 'react-bootstrap/Card'
import Container from 'react-bootstrap/Container'
import { Link, useNavigate, useParams } from 'react-router'
import { useAtualizarRegistro, useRegistroDoCadastro } from '../../hooks/useCadastro'
import { ERRO, classificarErroDeCadastro } from '../../lib/errosDeCadastro'
import { valoresDoFormularioDePessoa } from '../../lib/pessoa'
import { AcessoNegado } from '../AcessoNegado'
import { Carregando } from '../Carregando'
import { ErrorAlert } from '../ErrorAlert'
import { StatusBadge } from '../StatusBadge'
import { PessoaForm } from './PessoaForm'

/**
 * Edição de um registro (rotas /clientes/:id, /fornecedores/:id, /catalogo/:id). Carrega pelo id; o
 * código `naoEncontrado` do recurso mostra "… não encontrado". O PUT leva a `versao` lida e, em
 * conflito, "Recarregar dados" busca a versão atual (RNF-FE-29). `Formulario` e
 * `valoresDoFormulario` são os do recurso (padrão: pessoa).
 */
export function EdicaoDeRegistroPage({
  recurso,
  Formulario = PessoaForm,
  valoresDoFormulario = valoresDoFormularioDePessoa,
}) {
  const { textos, rota } = recurso
  const { id } = useParams()
  const navigate = useNavigate()
  const consulta = useRegistroDoCadastro(recurso, id)
  const atualizar = useAtualizarRegistro(recurso)
  const [acessoNegado, setAcessoNegado] = useState(false)
  const registro = consulta.data

  if (acessoNegado) {
    return <AcessoNegado />
  }
  if (consulta.isPending) {
    return <Carregando mensagem={textos.carregandoRegistro} />
  }
  if (consulta.isError) {
    const tipo = classificarErroDeCadastro(consulta.error, recurso.codigos)
    if (tipo === ERRO.SEM_PERMISSAO) {
      return <AcessoNegado />
    }
    // Um id malformado também não identifica nenhum registro da empresa.
    if (tipo === ERRO.NAO_ENCONTRADO || consulta.error.status === 400) {
      return <NaoEncontrado recurso={recurso} />
    }
    return (
      <Container className="py-5 mn-conteudo-medio">
        <title>{`${textos.editar} · MeuNegócio360`}</title>
        <h1>{textos.editar}</h1>
        <ErrorAlert
          acao="Tentar novamente"
          aoAcionar={() => consulta.refetch()}
          acaoDesabilitada={consulta.isFetching}
        >
          {textos.falhaRegistro}
        </ErrorAlert>
      </Container>
    )
  }

  const salvar = async (dados) => {
    await atualizar.mutateAsync({ id: registro.id, dados: { ...dados, versao: registro.versao } })
    navigate(rota, { state: { aviso: textos.atualizado } })
  }

  return (
    <Container className="py-5 mn-conteudo-medio">
      <title>{`${textos.editar} · MeuNegócio360`}</title>
      <h1>{textos.editar}</h1>
      <p className="d-flex flex-wrap align-items-center gap-2">
        Situação: <StatusBadge ativo={registro.ativo} />
      </p>
      <Card className="mt-3">
        <Card.Body className="p-4">
          <Formulario
            // Nova versão do servidor (após "Recarregar dados") recria o formulário com ela.
            key={registro.versao}
            recurso={recurso}
            registro={registro}
            valoresIniciais={valoresDoFormulario(registro)}
            textoEnviar="Salvar alterações"
            aoEnviar={salvar}
            aoCancelar={() => navigate(rota)}
            aoRecarregar={() => consulta.refetch()}
            aoNegarAcesso={() => setAcessoNegado(true)}
          />
        </Card.Body>
      </Card>
    </Container>
  )
}

function NaoEncontrado({ recurso }) {
  const { textos } = recurso
  return (
    <Container className="py-5">
      <title>{`${textos.naoEncontrado} · MeuNegócio360`}</title>
      <h1>{textos.naoEncontrado}</h1>
      <p>{textos.naoEncontradoDetalhe}</p>
      <Link to={recurso.rota}>{textos.voltarParaLista}</Link>
    </Container>
  )
}
