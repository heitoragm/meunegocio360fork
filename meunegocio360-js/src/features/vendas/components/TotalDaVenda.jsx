import { formatarCentavos } from '../../../shared/lib/money'

/**
 * Total da venda, em região aria-live para leitores de tela (RF-FE-007). Em rascunho é só uma
 * prévia calculada com inteiros; depois de salvar, a tela mostra o total devolvido pelo servidor.
 */
export function TotalDaVenda({ centavos }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="border-top border-dark pt-3 d-flex justify-content-end fs-5"
    >
      <span>
        Total da venda: <strong>{formatarCentavos(centavos)}</strong>
      </span>
    </div>
  )
}
