import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import Button from 'react-bootstrap/Button'
import Form from 'react-bootstrap/Form'
import Modal from 'react-bootstrap/Modal'
import Spinner from 'react-bootstrap/Spinner'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import {
  useAtualizarListaDoCadastro,
  useAtualizarRegistro,
  useCadastrarRegistro,
} from '../../../shared/hooks/useCadastro'
import {
  ERRO,
  classificarErroDeCadastro,
  mensagemDaAcao,
} from '../../../shared/lib/errosDeCadastro'
import { ApiError } from '../../../shared/lib/http'
import { aplicarErrosDeCampo } from '../../../shared/lib/mensagens'
import { ErrorAlert } from '../../../shared/ui/ErrorAlert'
import { Campo } from '../../../shared/ui/cadastro/Campo'
import { RECURSO_CATEGORIAS } from '../recurso'

const MENSAGEM_NOME = 'Informe o nome.'

/** Nome da categoria, espelhando o RF-BE-005 (RN-06): obrigatório, de 2 a 80 caracteres. */
const categoriaSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(1, MENSAGEM_NOME)
    .min(2, 'O nome deve ter ao menos 2 caracteres.')
    .max(80, 'O nome deve ter no máximo 80 caracteres.'),
})

/**
 * Criar ("Nova categoria") ou renomear uma categoria em modal (RF-FE-005, /catalogo/categorias).
 * Nome repetido, mesmo com outras maiúsculas ou sem acento, vira erro no campo
 * (CATEGORY_NAME_DUPLICATE). O resultado vai para a lista por `aoConcluir(mensagem)`. O pai
 * remonta o modal (`key`) a cada abertura, para começar sem dados nem erros antigos.
 */
export function CategoriaModal({ aberto, categoria, aoFechar, aoConcluir }) {
  const recurso = RECURSO_CATEGORIAS
  const { textos } = recurso
  const renomeando = Boolean(categoria)
  const cadastrar = useCadastrarRegistro(recurso)
  const renomear = useAtualizarRegistro(recurso)
  const atualizarLista = useAtualizarListaDoCadastro(recurso)
  const [erro, setErro] = useState(null)
  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(categoriaSchema),
    defaultValues: { nome: categoria?.nome ?? '' },
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    shouldFocusError: true,
  })

  const tratarErro = (falha) => {
    if (falha instanceof ApiError && falha.code === 'CATEGORY_NAME_DUPLICATE') {
      setError('nome', { type: 'server', message: textos.nomeDuplicado })
      setFocus('nome')
      return
    }
    const tipo = classificarErroDeCadastro(falha, recurso.codigos)
    if (tipo === ERRO.VALIDACAO) {
      const marcados = aplicarErrosDeCampo(falha.errors, ['nome'], setError)
      if (marcados.length > 0) {
        setFocus('nome')
        return
      }
    }
    if (tipo === ERRO.CONFLITO || tipo === ERRO.NAO_ENCONTRADO) {
      atualizarLista()
    }
    setErro(mensagemDaAcao(falha, recurso))
  }

  const enviar = handleSubmit(async ({ nome }) => {
    setErro(null)
    try {
      if (renomeando) {
        await renomear.mutateAsync({
          id: categoria.id,
          dados: { nome, versao: categoria.versao },
        })
        aoConcluir(textos.atualizado)
      } else {
        await cadastrar.mutateAsync({ nome })
        aoConcluir(textos.cadastrado)
      }
    } catch (falha) {
      tratarErro(falha)
    }
  })

  const titulo = renomeando ? textos.renomear : textos.novo
  return (
    <Modal
      show={aberto}
      onHide={isSubmitting ? undefined : aoFechar}
      onEntered={() => setFocus('nome')}
      backdrop={isSubmitting ? 'static' : true}
      centered
      aria-labelledby="categoria-modal-titulo"
    >
      <Form noValidate onSubmit={enviar}>
        <Modal.Header closeButton={!isSubmitting} closeLabel="Fechar">
          <Modal.Title id="categoria-modal-titulo" as="h2" className="h4">
            {titulo}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {erro && <ErrorAlert>{erro}</ErrorAlert>}
          <Campo
            prefixo="categoria"
            id="nome"
            rotulo="Nome da categoria"
            erro={errors.nome}
            className="mb-0"
          >
            {(props) => (
              <Form.Control
                type="text"
                autoComplete="off"
                maxLength={80}
                {...props}
                {...register('nome')}
              />
            )}
          </Campo>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-dark" onClick={aoFechar} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary" disabled={isSubmitting}>
            {isSubmitting && (
              <Spinner as="span" animation="border" size="sm" aria-hidden="true" className="me-2" />
            )}
            {renomeando ? 'Salvar nome' : textos.cadastrar}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  )
}
