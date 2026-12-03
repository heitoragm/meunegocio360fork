/**
 * Link "pular para o conteúdo" (RF-FE-006, "Estrutura da página", item 2): primeiro elemento
 * focável, visível só ao receber foco. Leva o foco ao alvo sem acrescentar "#" à URL.
 */
export function SkipLink({ alvo, children = 'Ir para o conteúdo principal' }) {
  const aoAtivar = (evento) => {
    const elemento = document.getElementById(alvo)
    if (!elemento) return
    evento.preventDefault()
    elemento.focus()
  }

  return (
    <a href={`#${alvo}`} className="visually-hidden-focusable mn-skip-link" onClick={aoAtivar}>
      {children}
    </a>
  )
}
