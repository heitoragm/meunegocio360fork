import { ROTULO_TIPO_ITEM, TIPO_ITEM } from '../itemCatalogo'

/**
 * Selo do tipo do item. O texto ("Produto", "Serviço") diz o tipo; a cor só reforça (RNF-060).
 * Cores do tema com contraste AA.
 */
export function TipoBadge({ tipo }) {
  const classe = tipo === TIPO_ITEM.SERVICO ? 'text-bg-light border border-dark' : 'text-bg-primary'
  return <span className={`badge ${classe}`}>{ROTULO_TIPO_ITEM[tipo] ?? tipo}</span>
}
