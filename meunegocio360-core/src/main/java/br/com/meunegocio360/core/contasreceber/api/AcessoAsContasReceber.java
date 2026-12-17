package br.com.meunegocio360.core.contasreceber.api;

import br.com.meunegocio360.core.shared.security.RegrasDeAcesso;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AuthorizeHttpRequestsConfigurer;
import org.springframework.stereotype.Component;

/**
 * Matriz de autorização das contas a receber (RNF-BE-47) aplicada por URL: ADMIN e
 * OPERADOR_FINANCEIRO em todas as operações; OPERADOR_COMERCIAL recebe 403 antes de qualquer
 * validação do corpo.
 */
@Component
class AcessoAsContasReceber implements RegrasDeAcesso {

  @Override
  public void aplicar(
      AuthorizeHttpRequestsConfigurer<HttpSecurity>.AuthorizationManagerRequestMatcherRegistry
          regras) {
    regras
        .requestMatchers("/api/v1/contas-receber", "/api/v1/contas-receber/**")
        .hasAnyRole("ADMIN", "OPERADOR_FINANCEIRO");
  }
}
