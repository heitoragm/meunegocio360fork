import { SeletorDeCadastro } from '../../../shared/ui/cadastro/SeletorDeCadastro'
import { RECURSO_FORNECEDORES } from '../recurso'

/**
 * Seletor de fornecedor para compras e contas a pagar (RF-FE-004): o combobox ARIA genérico de
 * shared/ui/cadastro, oferecendo só fornecedores ativos. Propriedades: `value`,
 * `onChange({ id, nome, documento })`, `invalid`, `disabled` e `label`.
 */
export function FornecedorSelect(props) {
  return <SeletorDeCadastro recurso={RECURSO_FORNECEDORES} {...props} />
}
