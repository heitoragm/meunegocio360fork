/**
 * Textos padrão de um cadastro (lista, formulário, modais e seletor), gerados a partir do nome do
 * recurso para que clientes e fornecedores digam exatamente o mesmo, cada um com o seu nome
 * (RF-FE-003, RF-FE-004). Os substantivos são masculinos ("o cliente", "o fornecedor"); um recurso
 * com outro gênero ou frase própria sobrescreve as chaves em `sobrescritas`.
 *
 * @param singular ex.: 'fornecedor'
 * @param plural ex.: 'fornecedores'
 * @param comHistorico mensagem de negócio da exclusão negada por histórico (RNF-097)
 */
export function criarTextosDeCadastro({ singular, plural, comHistorico, ...sobrescritas }) {
  const S = maiuscula(singular)
  return Object.freeze({
    titulo: maiuscula(plural),
    rotuloBusca: 'Buscar por nome ou documento',
    novo: `Novo ${singular}`,
    cadastrar: `Cadastrar ${singular}`,
    editar: `Editar ${singular}`,
    carregandoLista: `Carregando ${plural}…`,
    falhaLista: `Não foi possível carregar os ${plural}. Verifique sua conexão e tente novamente.`,
    paginaSemRegistros: `Esta página não tem ${plural}.`,
    vazio: `Nenhum ${singular} cadastrado. Cadastre o primeiro ${singular}.`,
    vazioBusca: `Nenhum ${singular} encontrado para a busca.`,
    encontrados: (n) => (n === 1 ? `1 ${singular} encontrado.` : `${n} ${plural} encontrados.`),
    cadastrado: `${S} cadastrado com sucesso.`,
    atualizado: `${S} atualizado com sucesso.`,
    excluido: `${S} excluído.`,
    inativado: `${S} inativado.`,
    reativado: `${S} reativado.`,
    tituloInativar: `Inativar ${singular}?`,
    botaoInativar: `Inativar ${singular}`,
    perguntaInativar: `Inativar o ${singular}`,
    consequenciaInativar:
      'Ele deixa de aparecer nas seleções de outras telas, mas continua consultável e pode ser reativado.',
    tituloExcluir: `Excluir ${singular}?`,
    botaoExcluir: `Excluir ${singular}`,
    perguntaExcluir: `Excluir o ${singular}`,
    tituloComHistorico: 'Não é possível excluir',
    comHistorico,
    naoExisteMais: `Este ${singular} não existe mais.`,
    naoEncontrado: `${S} não encontrado`,
    naoEncontradoDetalhe: `Este ${singular} não existe ou foi excluído.`,
    voltarParaLista: `Voltar para a lista de ${plural}`,
    carregandoRegistro: `Carregando ${singular}…`,
    falhaRegistro: `Não foi possível carregar o ${singular}. Verifique sua conexão e tente novamente.`,
    documentoDuplicado: `Já existe um ${singular} com este documento. Ele pode estar inativo; busque por ele e reative.`,
    conflito: `Os dados deste ${singular} foram alterados em outra sessão depois que você os abriu. Recarregue para ver a versão atual.`,
    conflitoNaLista: `Este ${singular} foi alterado em outra sessão. A lista foi atualizada; tente de novo.`,
    semPermissao: `Seu perfil não tem permissão para alterar ${plural}.`,
    rotuloSeletor: S,
    seletorNenhum: `Nenhum ${singular} encontrado.`,
    seletorEncontrados: (n) =>
      n === 1
        ? `1 ${singular} encontrado. Use as setas para escolher.`
        : `${n} ${plural} encontrados. Use as setas para escolher.`,
    ...sobrescritas,
  })
}

function maiuscula(texto) {
  return `${texto.charAt(0).toUpperCase()}${texto.slice(1)}`
}
