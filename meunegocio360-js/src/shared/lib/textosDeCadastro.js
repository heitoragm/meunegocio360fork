/**
 * Textos padrão de um cadastro (lista, formulário, modais e seletor), gerados a partir do nome do
 * recurso para que todos os cadastros digam exatamente o mesmo, cada um com o seu nome (RF-FE-003,
 * RF-FE-004, RF-FE-005). `feminino` ajusta artigos e concordância ("a categoria", "Categoria
 * excluída."); frases próprias de um recurso sobrescrevem as chaves em `sobrescritas`.
 *
 * @param singular ex.: 'fornecedor'
 * @param plural ex.: 'fornecedores'
 * @param comHistorico mensagem de negócio da exclusão negada por vínculos (RNF-097)
 * @param feminino substantivo feminino (ex.: 'categoria')
 */
export function criarTextosDeCadastro({
  singular,
  plural,
  comHistorico,
  feminino = false,
  ...sobrescritas
}) {
  const S = maiuscula(singular)
  const g = feminino ? GENERO.feminino : GENERO.masculino
  const encontrado = `encontrad${g.o}`
  return Object.freeze({
    titulo: maiuscula(plural),
    rotuloBusca: 'Buscar por nome ou documento',
    novo: `${g.Novo} ${singular}`,
    cadastrar: `Cadastrar ${singular}`,
    editar: `Editar ${singular}`,
    carregandoLista: `Carregando ${plural}…`,
    falhaLista: `Não foi possível carregar ${g.os} ${plural}. Verifique sua conexão e tente novamente.`,
    paginaSemRegistros: `Esta página não tem ${plural}.`,
    vazio: `${g.Nenhum} ${singular} cadastrad${g.o}. Cadastre ${g.o} primeir${g.o} ${singular}.`,
    vazioBusca: `${g.Nenhum} ${singular} ${encontrado} para a busca.`,
    encontrados: (n) =>
      n === 1 ? `1 ${singular} ${encontrado}.` : `${n} ${plural} ${encontrado}s.`,
    cadastrado: `${S} cadastrad${g.o} com sucesso.`,
    atualizado: `${S} atualizad${g.o} com sucesso.`,
    excluido: `${S} excluíd${g.o}.`,
    inativado: `${S} inativad${g.o}.`,
    reativado: `${S} reativad${g.o}.`,
    tituloInativar: `Inativar ${singular}?`,
    botaoInativar: `Inativar ${singular}`,
    perguntaInativar: `Inativar ${g.o} ${singular}`,
    consequenciaInativar: `${g.Ele} deixa de aparecer nas seleções de outras telas, mas continua consultável e pode ser reativad${g.o}.`,
    tituloExcluir: `Excluir ${singular}?`,
    botaoExcluir: `Excluir ${singular}`,
    perguntaExcluir: `Excluir ${g.o} ${singular}`,
    tituloComHistorico: 'Não é possível excluir',
    comHistorico,
    naoExisteMais: `${g.Este} ${singular} não existe mais.`,
    naoEncontrado: `${S} não ${encontrado}`,
    naoEncontradoDetalhe: `${g.Este} ${singular} não existe ou foi excluíd${g.o}.`,
    voltarParaLista: `Voltar para a lista de ${plural}`,
    carregandoRegistro: `Carregando ${singular}…`,
    falhaRegistro: `Não foi possível carregar ${g.o} ${singular}. Verifique sua conexão e tente novamente.`,
    documentoDuplicado: `Já existe ${g.um} ${singular} com este documento. ${g.Ele} pode estar inativ${g.o}; busque por ${g.ele} e reative.`,
    conflito: `Os dados ${g.deste} ${singular} foram alterados em outra sessão depois que você os abriu. Recarregue para ver a versão atual.`,
    conflitoNaLista: `${g.Este} ${singular} foi alterad${g.o} em outra sessão. A lista foi atualizada; tente de novo.`,
    semPermissao: `Seu perfil não tem permissão para alterar ${plural}.`,
    rotuloSeletor: S,
    seletorPlaceholder: 'Digite o nome ou o documento',
    seletorNenhum: `${g.Nenhum} ${singular} ${encontrado}.`,
    seletorEncontrados: (n) =>
      n === 1
        ? `1 ${singular} ${encontrado}. Use as setas para escolher.`
        : `${n} ${plural} ${encontrado}s. Use as setas para escolher.`,
    ...sobrescritas,
  })
}

const GENERO = Object.freeze({
  masculino: {
    o: 'o',
    os: 'os',
    um: 'um',
    Novo: 'Novo',
    Nenhum: 'Nenhum',
    Este: 'Este',
    deste: 'deste',
    Ele: 'Ele',
    ele: 'ele',
  },
  feminino: {
    o: 'a',
    os: 'as',
    um: 'uma',
    Novo: 'Nova',
    Nenhum: 'Nenhuma',
    Este: 'Esta',
    deste: 'desta',
    Ele: 'Ela',
    ele: 'ela',
  },
})

function maiuscula(texto) {
  return `${texto.charAt(0).toUpperCase()}${texto.slice(1)}`
}
