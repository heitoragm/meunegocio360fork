import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import Button from 'react-bootstrap/Button'
import Col from 'react-bootstrap/Col'
import Form from 'react-bootstrap/Form'
import InputGroup from 'react-bootstrap/InputGroup'
import Row from 'react-bootstrap/Row'
import Spinner from 'react-bootstrap/Spinner'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { Link } from 'react-router'
import { useAtualizarListaDoCadastro } from '../../../shared/hooks/useCadastro'
import {
  ERRO,
  MENSAGEM_EMPRESA_INATIVA,
  MENSAGEM_FALHA,
  classificarErroDeCadastro,
} from '../../../shared/lib/errosDeCadastro'
import { ApiError } from '../../../shared/lib/http'
import { aplicarErrosDeCampo } from '../../../shared/lib/mensagens'
import { mascararMoeda, normalizarMoeda } from '../../../shared/lib/moeda'
import { ErrorAlert } from '../../../shared/ui/ErrorAlert'
import { Campo } from '../../../shared/ui/cadastro/Campo'
import { useCategoriasAtivas } from '../hooks/useCategoriasAtivas'
import {
  CAMPOS_DO_ITEM,
  LIMITE_DA_DESCRICAO,
  ROTULO_TIPO_ITEM,
  TIPO_ITEM,
  UNIDADE_PADRAO,
  VALORES_VAZIOS_DO_ITEM,
  itemSchema,
} from '../itemCatalogo'
import { RECURSO_CATEGORIAS } from '../recurso'

const AJUDA_TIPO_FIXO = 'O tipo não pode ser alterado depois de criado.'

/**
 * Formulário de produto ou serviço (RF-FE-005, "Formulário do item"), no cadastro e na edição.
 * React Hook Form + Zod com a marcação do Bootstrap (RNF-FE-20). O preço é digitado com máscara
 * pt-BR e enviado como decimal em string (RNF-FE-28). Na edição (`registro`), o tipo fica
 * desabilitado e vai inalterado ao PUT (RN-02). Não há campo de estoque mínimo (fora do escopo).
 */
export function ItemCatalogoForm({
  recurso,
  registro,
  valoresIniciais,
  textoEnviar,
  aoEnviar,
  aoCancelar,
  aoRecarregar,
  aoNegarAcesso,
}) {
  const edicao = Boolean(registro)
  const { textos, prefixoId: prefixo } = recurso
  const [erro, setErro] = useState(null)
  // A unidade padrão acompanha o tipo enquanto o usuário não a alterar.
  const [unidadeAlterada, setUnidadeAlterada] = useState(edicao)
  const categorias = useCategoriasAtivas()
  const atualizarCategorias = useAtualizarListaDoCadastro(RECURSO_CATEGORIAS)
  const {
    register,
    control,
    handleSubmit,
    setError,
    setFocus,
    setValue,
    formState: { errors, isSubmitting, isSubmitted },
  } = useForm({
    resolver: zodResolver(itemSchema),
    defaultValues: valoresIniciais ?? VALORES_VAZIOS_DO_ITEM,
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    shouldFocusError: true,
  })
  const tipo = useWatch({ control, name: 'tipo' })
  const descricao = useWatch({ control, name: 'descricao' }) ?? ''

  const aoTrocarTipo = (e) => {
    const padrao = UNIDADE_PADRAO[e.target.value]
    if (padrao && !unidadeAlterada) {
      setValue('unidade', padrao, { shouldValidate: isSubmitted })
    }
  }

  const tratarErro = (falha) => {
    if (falha instanceof ApiError) {
      switch (falha.code) {
        case 'ITEM_CODE_DUPLICATE':
          setError('codigo', { type: 'server', message: textos.codigoDuplicado })
          setFocus('codigo')
          return
        case 'CATEGORY_INVALID':
          // A categoria foi inativada ou excluída em outra sessão: a lista é buscada de novo.
          setError('categoriaId', { type: 'server', message: textos.categoriaInvalida })
          setFocus('categoriaId')
          atualizarCategorias()
          return
        case 'ITEM_TYPE_IMMUTABLE':
          setErro({ mensagem: textos.tipoImutavel, recarregar: Boolean(aoRecarregar) })
          return
        default:
      }
    }
    switch (classificarErroDeCadastro(falha, recurso.codigos)) {
      case ERRO.VALIDACAO: {
        const marcados = aplicarErrosDeCampo(falha.errors, CAMPOS_DO_ITEM, setError)
        if (marcados.length > 0) {
          setFocus(marcados[0])
          return
        }
        setErro({ mensagem: MENSAGEM_FALHA, tentarNovamente: true })
        return
      }
      case ERRO.CONFLITO:
        setErro({ mensagem: textos.conflito, recarregar: true })
        return
      case ERRO.EMPRESA_INATIVA:
        setErro({ mensagem: MENSAGEM_EMPRESA_INATIVA, linkEmpresa: true })
        return
      case ERRO.SEM_PERMISSAO:
        aoNegarAcesso()
        return
      default:
        setErro({ mensagem: MENSAGEM_FALHA, tentarNovamente: true })
    }
  }

  const enviar = async (dados) => {
    setErro(null)
    try {
      await aoEnviar(dados)
    } catch (falha) {
      tratarErro(falha)
    }
  }

  const reenviar = handleSubmit(enviar)
  const acaoDoErro = erro?.recarregar
    ? { acao: 'Recarregar dados', aoAcionar: aoRecarregar }
    : erro?.tentarNovamente
      ? { acao: 'Tentar novamente', aoAcionar: reenviar }
      : {}
  const erroTipo = errors.tipo
  const idErroTipo = `${prefixo}-tipo-erro`
  const idAjudaTipo = `${prefixo}-tipo-ajuda`

  return (
    <Form noValidate onSubmit={reenviar}>
      {erro && (
        <ErrorAlert {...acaoDoErro} acaoDesabilitada={isSubmitting}>
          {erro.mensagem}
          {erro.linkEmpresa && (
            <>
              {' '}
              <Link to="/empresa">Ir para a empresa</Link>
            </>
          )}
        </ErrorAlert>
      )}

      <fieldset className="mb-3" aria-describedby={edicao ? idAjudaTipo : undefined}>
        <legend className="form-label fs-6 mb-2">Tipo</legend>
        <div className="d-flex flex-wrap column-gap-4">
          {Object.values(TIPO_ITEM).map((opcao) =>
            edicao ? (
              // Na edição o tipo só é exibido: o valor original segue nos dados do formulário.
              <Form.Check
                key={opcao}
                type="radio"
                id={`${prefixo}-tipo-${opcao}`}
                name={`${prefixo}-tipo-fixo`}
                label={ROTULO_TIPO_ITEM[opcao]}
                checked={tipo === opcao}
                disabled
                readOnly
                className="mn-opcao"
              />
            ) : (
              <Form.Check
                key={opcao}
                type="radio"
                id={`${prefixo}-tipo-${opcao}`}
                label={ROTULO_TIPO_ITEM[opcao]}
                value={opcao}
                isInvalid={Boolean(erroTipo)}
                aria-describedby={erroTipo ? idErroTipo : undefined}
                className="mn-opcao"
                {...register('tipo', { onChange: aoTrocarTipo })}
              />
            ),
          )}
        </div>
        {edicao && (
          <div className="form-text" id={idAjudaTipo}>
            {AJUDA_TIPO_FIXO}
          </div>
        )}
        {erroTipo && (
          <div className="invalid-feedback d-block" id={idErroTipo}>
            {erroTipo.message}
          </div>
        )}
      </fieldset>

      <Row>
        <Col md={8}>
          <Campo prefixo={prefixo} id="nome" rotulo="Nome" erro={errors.nome}>
            {(props) => (
              <Form.Control
                type="text"
                autoComplete="off"
                maxLength={150}
                {...props}
                {...register('nome')}
              />
            )}
          </Campo>
        </Col>
        <Col md={4}>
          <Campo prefixo={prefixo} id="codigo" rotulo="Código (opcional)" erro={errors.codigo}>
            {(props) => (
              <Form.Control
                type="text"
                autoComplete="off"
                maxLength={40}
                {...props}
                {...register('codigo')}
              />
            )}
          </Campo>
        </Col>
      </Row>

      <Campo
        prefixo={prefixo}
        id="descricao"
        rotulo="Descrição (opcional)"
        erro={errors.descricao}
        ajuda={`${descricao.length} de ${LIMITE_DA_DESCRICAO} caracteres.`}
      >
        {(props) => (
          <Form.Control
            as="textarea"
            rows={3}
            maxLength={LIMITE_DA_DESCRICAO}
            {...props}
            {...register('descricao')}
          />
        )}
      </Campo>

      <Campo
        prefixo={prefixo}
        id="categoriaId"
        rotulo="Categoria (opcional)"
        erro={errors.categoriaId}
        ajuda={ajudaDasCategorias(categorias)}
      >
        {(props) => (
          <Form.Select {...props} {...register('categoriaId')}>
            <option value="">Sem categoria</option>
            {opcoesDeCategoria(categorias.data, registro?.categoria).map((opcao) => (
              <option key={opcao.id} value={opcao.id}>
                {opcao.rotulo}
              </option>
            ))}
          </Form.Select>
        )}
      </Campo>
      {categorias.isError && (
        <Button
          variant="outline-dark"
          className="mb-3"
          onClick={() => categorias.refetch()}
          disabled={categorias.isFetching}
        >
          Carregar categorias novamente
        </Button>
      )}

      <Row>
        <Col xs={12} sm={5} md={4}>
          <Campo
            prefixo={prefixo}
            id="unidade"
            rotulo="Unidade"
            erro={errors.unidade}
            ajuda="Ex.: UN, KG, H."
          >
            {(props) => (
              <Controller
                name="unidade"
                control={control}
                render={({ field }) => (
                  <Form.Control
                    type="text"
                    autoComplete="off"
                    autoCapitalize="characters"
                    maxLength={6}
                    {...props}
                    {...field}
                    onChange={(e) => {
                      setUnidadeAlterada(true)
                      field.onChange(e.target.value.toUpperCase())
                    }}
                  />
                )}
              />
            )}
          </Campo>
        </Col>
        <Col xs={12} sm={7} md={8}>
          <Campo prefixo={prefixo} id="preco" rotulo="Preço (R$)" erro={errors.preco}>
            {(props) => (
              <Controller
                name="preco"
                control={control}
                render={({ field }) => (
                  <InputGroup hasValidation>
                    <InputGroup.Text aria-hidden="true">R$</InputGroup.Text>
                    <Form.Control
                      type="text"
                      inputMode="decimal"
                      autoComplete="off"
                      placeholder="0,00"
                      {...props}
                      {...field}
                      onChange={(e) => field.onChange(mascararMoeda(e.target.value))}
                      onBlur={() => {
                        field.onChange(normalizarMoeda(field.value))
                        field.onBlur()
                      }}
                    />
                  </InputGroup>
                )}
              />
            )}
          </Campo>
        </Col>
      </Row>

      <div className="d-flex flex-wrap gap-2 mt-2">
        <Button type="submit" variant="primary" disabled={isSubmitting}>
          {isSubmitting && (
            <Spinner as="span" animation="border" size="sm" aria-hidden="true" className="me-2" />
          )}
          {isSubmitting ? 'Salvando…' : textoEnviar}
        </Button>
        <Button type="button" variant="outline-dark" onClick={aoCancelar} disabled={isSubmitting}>
          Cancelar
        </Button>
      </div>
    </Form>
  )
}

/**
 * Categorias ativas e, na edição, a categoria atual do item mesmo que tenha sido inativada depois:
 * o backend aceita mantê-la (RN-05), e ela não pode sumir do campo sem o usuário perceber.
 */
function opcoesDeCategoria(pagina, categoriaAtual) {
  const ativas = (pagina?.content ?? []).map((c) => ({ id: c.id, rotulo: c.nome }))
  // Presente desde o primeiro desenho, para o campo não exibir "Sem categoria" enquanto carrega.
  if (categoriaAtual && !ativas.some((c) => c.id === categoriaAtual.id)) {
    const listaCompleta = Boolean(pagina) && pagina.totalElements <= ativas.length
    ativas.unshift({
      id: categoriaAtual.id,
      rotulo: listaCompleta ? `${categoriaAtual.nome} (inativa)` : categoriaAtual.nome,
    })
  }
  return ativas
}

function ajudaDasCategorias(categorias) {
  if (categorias.isPending) return 'Carregando categorias…'
  if (categorias.isError) return 'Não foi possível carregar as categorias.'
  return 'Somente categorias ativas podem ser escolhidas.'
}
