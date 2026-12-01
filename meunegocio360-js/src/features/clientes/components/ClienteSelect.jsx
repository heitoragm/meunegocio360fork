import { SeletorDeCadastro } from '../../../shared/ui/cadastro/SeletorDeCadastro'
import { RECURSO_CLIENTES } from '../recurso'

/**
 * Seletor de cliente para qualquer tela que o referencie (RF-FE-003): combobox ARIA que só oferece
 * clientes ativos. Propriedades: `value`, `onChange({ id, nome, documento })`, `invalid`,
 * `disabled` e `label`.
 */
export function ClienteSelect(props) {
  return <SeletorDeCadastro recurso={RECURSO_CLIENTES} {...props} />
}
