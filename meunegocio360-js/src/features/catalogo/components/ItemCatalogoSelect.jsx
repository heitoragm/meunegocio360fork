import { SeletorDeCadastro } from '../../../shared/ui/cadastro/SeletorDeCadastro'
import { RECURSO_ITENS } from '../recurso'

/**
 * Seletor reutilizável de produto ou serviço (RF-FE-005), com o mesmo padrão ARIA e de teclado do
 * ClienteSelect. Sugere somente itens ATIVOS, com nome, código, tipo e preço.
 *
 * `tipo` ('PRODUTO' ou 'SERVICO') é repassado À API, que filtra no servidor: telas de controle de
 * estoque DEVEM usar `tipo="PRODUTO"`, para que um serviço nunca seja oferecido nelas (RN-08 do
 * RF-BE-005). Sem `tipo`, produtos e serviços são sugeridos.
 *
 * `onChange` recebe `{ id, nome, codigo, tipo, unidade, preco }` (preço em decimal string) ou `null`.
 */
export function ItemCatalogoSelect({ tipo, ...props }) {
  return (
    <SeletorDeCadastro recurso={RECURSO_ITENS} filtros={tipo ? { tipo } : undefined} {...props} />
  )
}
