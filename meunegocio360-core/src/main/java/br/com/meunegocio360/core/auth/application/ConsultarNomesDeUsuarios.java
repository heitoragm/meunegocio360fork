package br.com.meunegocio360.core.auth.application;

import br.com.meunegocio360.core.auth.domain.Usuario;
import br.com.meunegocio360.core.auth.domain.UsuarioRepository;
import java.util.Collection;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Nomes de usuários para exibir "quem fez" em histórico e auditoria (RF-BE-007, RN-12). Diferente
 * de {@link ConsultarUsuarioAutenticado}, inclui usuários hoje inativos: quem confirmou uma venda
 * continua aparecendo no histórico depois de desligado. Devolve só o nome, nunca e-mail ou hash.
 */
@Service
public class ConsultarNomesDeUsuarios {

  private final UsuarioRepository usuarios;

  public ConsultarNomesDeUsuarios(UsuarioRepository usuarios) {
    this.usuarios = usuarios;
  }

  /** Mapa id → nome; ids desconhecidos ficam de fora. */
  @Transactional(readOnly = true)
  public Map<UUID, String> executar(Collection<UUID> ids) {
    Map<UUID, String> nomes = new HashMap<>();
    for (UUID id : Set.copyOf(ids)) {
      usuarios.findById(id).map(Usuario::getNome).ifPresent(nome -> nomes.put(id, nome));
    }
    return nomes;
  }
}
