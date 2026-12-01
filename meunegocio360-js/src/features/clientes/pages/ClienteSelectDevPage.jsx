import { PaginaDeApoioDoSeletor } from '../../../shared/ui/cadastro/PaginaDeApoioDoSeletor'
import { ClienteSelect } from '../components/ClienteSelect'

/** Rota de apoio /dev/cliente-select (RF-FE-003), registrada só em desenvolvimento. */
export default function ClienteSelectDevPage() {
  return (
    <PaginaDeApoioDoSeletor
      titulo="ClienteSelect"
      descricao="Página de apoio, disponível só em desenvolvimento. Busca somente clientes ativos."
    >
      {(valor, aoMudar) => <ClienteSelect value={valor} onChange={aoMudar} label="Cliente" />}
    </PaginaDeApoioDoSeletor>
  )
}
