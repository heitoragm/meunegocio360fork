import { useEffect, useId, useState } from 'react'
import Button from 'react-bootstrap/Button'
import Form from 'react-bootstrap/Form'
import { SITUACAO, useBuscaDeCadastro } from '../../hooks/useCadastro'
import { useDebounce } from '../../hooks/useDebounce'
import { formatarDocumento } from '../../lib/documento'

const MINIMO_DE_CARACTERES = 2
const TAMANHO_DA_SUGESTAO = 10

/**
 * Combobox genérico de seleção de registro (ClienteSelect, RF-FE-003; FornecedorSelect,
 * RF-FE-004). Segue o padrão ARIA de combobox com lista (`role="combobox"` + `role="listbox"`),
 * busca por nome ou documento com debounce de 400 ms a partir de 2 caracteres e oferece somente
 * registros ATIVOS. Usa a mesma busca da lista do recurso (useBuscaDeCadastro); telas futuras
 * reutilizam o seletor exposto por cada feature, nunca recriam a busca.
 *
 * Teclado: setas navegam, Enter seleciona, Esc fecha e Tab sai do campo.
 * `onChange` recebe o resumo do registro (padrão `{ id, nome, documento }`; o recurso pode definir
 * `seletor.resumir`), ou `null` quando o texto é alterado. `filtros` são repassados à API (ex.:
 * `{ tipo: 'PRODUTO' }` no ItemCatalogoSelect, RF-FE-005); a busca é sempre de ATIVOS.
 */
export function SeletorDeCadastro({
  recurso,
  filtros,
  value,
  onChange,
  label = recurso.textos.rotuloSeletor,
  invalid = false,
  disabled = false,
  id: idExterno,
  'aria-describedby': descritoPor,
}) {
  const idGerado = useId()
  const id = idExterno ?? `${recurso.prefixoId}-select-${idGerado}`
  const idLista = `${id}-lista`
  const idStatus = `${id}-status`

  const [texto, setTexto] = useState(value?.nome ?? '')
  const [valorVisto, setValorVisto] = useState(value)
  const [aberto, setAberto] = useState(false)
  const [ativo, setAtivo] = useState(-1)
  const termo = useDebounce(texto)
  const resumir = recurso.seletor?.resumir ?? resumirPessoa
  const descrever = recurso.seletor?.descrever ?? descreverPessoa

  // O valor mudou por fora (ex.: o formulário foi limpo): o campo acompanha.
  if (value !== valorVisto) {
    setValorVisto(value)
    setTexto(value?.nome ?? '')
  }

  const termoValido = termo.trim().length >= MINIMO_DE_CARACTERES
  const busca = useBuscaDeCadastro(
    recurso,
    { ...filtros, q: termo, situacao: SITUACAO.ATIVO, page: 0, size: TAMANHO_DA_SUGESTAO },
    { enabled: aberto && termoValido && !disabled },
  )
  const digitando = texto !== termo
  const textoValido = texto.trim().length >= MINIMO_DE_CARACTERES
  const sugestoes =
    aberto && textoValido && termoValido && !busca.isError ? (busca.data?.content ?? []) : []
  const listaVisivel = sugestoes.length > 0
  const status = mensagemDeStatus({
    textos: recurso.textos,
    aberto,
    textoValido,
    digitando,
    busca,
    sugestoes,
  })

  useEffect(() => {
    if (ativo >= 0) {
      document.getElementById(`${id}-opcao-${ativo}`)?.scrollIntoView({ block: 'nearest' })
    }
  }, [ativo, id])

  const selecionar = (registro) => {
    const escolhido = resumir(registro)
    onChange(escolhido)
    setValorVisto(escolhido)
    setTexto(registro.nome)
    setAberto(false)
    setAtivo(-1)
  }

  const aoDigitar = (e) => {
    setTexto(e.target.value)
    setAberto(true)
    setAtivo(-1)
    if (value) {
      // Texto alterado desfaz a seleção, sem apagar o que está sendo digitado.
      setValorVisto(null)
      onChange(null)
    }
  }

  const aoTeclar = (e) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setAberto(true)
        if (listaVisivel) setAtivo((i) => (i + 1) % sugestoes.length)
        break
      case 'ArrowUp':
        e.preventDefault()
        setAberto(true)
        if (listaVisivel) setAtivo((i) => (i <= 0 ? sugestoes.length - 1 : i - 1))
        break
      case 'Enter':
        if (listaVisivel && ativo >= 0) {
          e.preventDefault()
          selecionar(sugestoes[ativo])
        }
        break
      case 'Escape':
        if (aberto) {
          e.preventDefault()
          setAberto(false)
          setAtivo(-1)
        }
        break
      case 'Tab':
        setAberto(false)
        setAtivo(-1)
        break
      default:
    }
  }

  return (
    <Form.Group className="mb-3 position-relative" controlId={id}>
      <Form.Label>{label}</Form.Label>
      <Form.Control
        type="text"
        role="combobox"
        autoComplete="off"
        placeholder={recurso.textos.seletorPlaceholder}
        value={texto}
        onChange={aoDigitar}
        onKeyDown={aoTeclar}
        onFocus={() => setAberto(true)}
        onBlur={() => {
          setAberto(false)
          setAtivo(-1)
        }}
        disabled={disabled}
        isInvalid={invalid}
        aria-invalid={invalid}
        aria-autocomplete="list"
        aria-expanded={listaVisivel}
        aria-controls={idLista}
        aria-activedescendant={listaVisivel && ativo >= 0 ? `${id}-opcao-${ativo}` : undefined}
        aria-describedby={[idStatus, descritoPor].filter(Boolean).join(' ')}
      />
      <ul
        id={idLista}
        role="listbox"
        aria-label={`Sugestões de ${label.toLowerCase()}`}
        hidden={!listaVisivel}
        className="list-group position-absolute w-100 shadow mn-sugestoes"
      >
        {sugestoes.map((registro, i) => (
          <li
            key={registro.id}
            id={`${id}-opcao-${i}`}
            role="option"
            aria-selected={i === ativo}
            className={`list-group-item list-group-item-action mn-opcao-sugestao${i === ativo ? ' active' : ''}`}
            // mousedown, e não click: o campo não perde o foco antes da seleção.
            onMouseDown={(e) => {
              e.preventDefault()
              selecionar(registro)
            }}
          >
            <span className="d-block fw-semibold">{registro.nome}</span>
            <span className="d-block small">{descrever(registro)}</span>
          </li>
        ))}
      </ul>
      <div id={idStatus} role="status" aria-live="polite" className="small mt-1">
        {status}
      </div>
      {busca.isError && textoValido && (
        <Button
          variant="outline-dark"
          className="mt-2"
          onClick={() => {
            setAberto(true)
            busca.refetch()
          }}
        >
          Tentar novamente
        </Button>
      )}
    </Form.Group>
  )
}

function resumirPessoa(registro) {
  return { id: registro.id, nome: registro.nome, documento: registro.documento }
}

function descreverPessoa(registro) {
  return formatarDocumento(registro.tipoPessoa, registro.documento)
}

function mensagemDeStatus({ textos, aberto, textoValido, digitando, busca, sugestoes }) {
  if (textoValido && busca.isError && !busca.isFetching) return 'Erro ao buscar.'
  if (!aberto) return ''
  if (!textoValido) return `Digite ao menos ${MINIMO_DE_CARACTERES} caracteres para buscar.`
  if (digitando || busca.isFetching) return 'Buscando…'
  if (sugestoes.length === 0) return textos.seletorNenhum
  return textos.seletorEncontrados(sugestoes.length)
}
