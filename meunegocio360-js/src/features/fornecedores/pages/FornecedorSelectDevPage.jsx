import { PaginaDeApoioDoSeletor } from '../../../shared/ui/cadastro/PaginaDeApoioDoSeletor'
import { FornecedorSelect } from '../components/FornecedorSelect'

/** Rota de apoio /dev/fornecedor-select (RF-FE-004), registrada só em desenvolvimento. */
export default function FornecedorSelectDevPage() {
  return (
    <PaginaDeApoioDoSeletor
      titulo="FornecedorSelect"
      descricao="Página de apoio, disponível só em desenvolvimento. Busca somente fornecedores ativos."
    >
      {(valor, aoMudar) => <FornecedorSelect value={valor} onChange={aoMudar} label="Fornecedor" />}
    </PaginaDeApoioDoSeletor>
  )
}
