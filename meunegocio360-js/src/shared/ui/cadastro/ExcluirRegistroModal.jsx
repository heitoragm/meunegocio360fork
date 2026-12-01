import { useState } from 'react'
import { useAlterarSituacaoDoRegistro, useExcluirRegistro } from '../../hooks/useCadastro'
import { ERRO, classificarErroDeCadastro, mensagemDaAcao } from '../../lib/errosDeCadastro'
import { ConfirmModal } from '../ConfirmModal'
import { ErrorAlert } from '../ErrorAlert'

/**
 * Exclusão com confirmação (RF-FE-003, RF-FE-004, RNF-097). Se o registro tem histórico (código
 * `comHistorico` do recurso, ex.: CUSTOMER_HAS_HISTORY, SUPPLIER_HAS_HISTORY), o modal continua
 * aberto com a mensagem de negócio e passa a oferecer "Inativar …". O resultado vai para a página
 * por `aoConcluir({ mensagem, sucesso })`.
 */
export function ExcluirRegistroModal({
  recurso,
  registro,
  aberto,
  aoFechar,
  aoConcluir,
  aoFechado,
}) {
  const excluir = useExcluirRegistro(recurso)
  const inativar = useAlterarSituacaoDoRegistro(recurso)
  const { textos } = recurso
  const [comHistorico, setComHistorico] = useState(false)
  const [erro, setErro] = useState(null)
  const ocupado = excluir.isPending || inativar.isPending

  const confirmarExclusao = () => {
    setErro(null)
    excluir.mutate(
      { id: registro.id },
      {
        onSuccess: () => aoConcluir({ mensagem: textos.excluido, sucesso: true }),
        onError: (falha) => {
          const tipo = classificarErroDeCadastro(falha, recurso.codigos)
          if (tipo === ERRO.COM_HISTORICO) {
            setComHistorico(true)
          } else if (tipo === ERRO.NAO_ENCONTRADO) {
            aoConcluir({ mensagem: textos.naoExisteMais, sucesso: false, atualizar: true })
          } else {
            setErro(mensagemDaAcao(falha, recurso))
          }
        },
      },
    )
  }

  const confirmarInativacao = () => {
    setErro(null)
    inativar.mutate(
      { id: registro.id, ativo: false, versao: registro.versao },
      {
        onSuccess: () => aoConcluir({ mensagem: textos.inativado, sucesso: true }),
        onError: (falha) => {
          if (classificarErroDeCadastro(falha, recurso.codigos) === ERRO.NAO_ENCONTRADO) {
            aoConcluir({ mensagem: textos.naoExisteMais, sucesso: false, atualizar: true })
          } else {
            setErro(mensagemDaAcao(falha, recurso))
          }
        },
      },
    )
  }

  if (!registro) {
    return null
  }

  return (
    <ConfirmModal
      aberto={aberto}
      titulo={comHistorico ? textos.tituloComHistorico : textos.tituloExcluir}
      textoConfirmar={comHistorico ? textos.botaoInativar : textos.botaoExcluir}
      varianteConfirmar={comHistorico ? 'primary' : 'danger'}
      confirmando={ocupado}
      aoConfirmar={comHistorico ? confirmarInativacao : confirmarExclusao}
      aoCancelar={aoFechar}
      aoFechado={aoFechado}
    >
      {comHistorico ? (
        <ErrorAlert className="mb-0">{textos.comHistorico}</ErrorAlert>
      ) : (
        <p className="mb-0">
          {textos.perguntaExcluir} <strong>{registro.nome}</strong>? Esta ação não pode ser
          desfeita.
        </p>
      )}
      {erro && <ErrorAlert className="mt-3 mb-0">{erro}</ErrorAlert>}
    </ConfirmModal>
  )
}
