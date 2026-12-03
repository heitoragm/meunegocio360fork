// Perfis de acesso da sessão (RN-07 do RF-BE-002) e seus rótulos, centralizados em um único lugar
// (RF-FE-002, RF-FE-006). O frontend usa os perfis só para a experiência de uso; quem autoriza é o backend (RNF-FE-16).

export const ACCESS_PROFILES = Object.freeze({
  ADMIN: 'ADMIN',
  OPERADOR_COMERCIAL: 'OPERADOR_COMERCIAL',
  OPERADOR_FINANCEIRO: 'OPERADOR_FINANCEIRO',
})

export const TODOS_OS_PERFIS = Object.freeze(Object.values(ACCESS_PROFILES))

export const NOME_DO_PERFIL = Object.freeze({
  [ACCESS_PROFILES.ADMIN]: 'Administrador',
  [ACCESS_PROFILES.OPERADOR_COMERCIAL]: 'Operador comercial',
  [ACCESS_PROFILES.OPERADOR_FINANCEIRO]: 'Operador financeiro',
})

export function podeAcessar(perfil, permitidos) {
  return Boolean(perfil) && permitidos.includes(perfil)
}
