package br.com.meunegocio360.core.shared.numeracao.infra;

import br.com.meunegocio360.core.shared.numeracao.domain.ContadorDeNumeracao;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.util.UUID;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Incremento atômico com {@code INSERT … ON CONFLICT DO UPDATE … RETURNING}: a linha do contador
 * fica bloqueada até o fim da transação, o que serializa confirmações concorrentes da mesma empresa
 * sem ler e somar em memória.
 */
@Component
class ContadorDeNumeracaoNoBanco implements ContadorDeNumeracao {

  private static final String INCREMENTO =
      """
      INSERT INTO contador_numeracao (empresa_id, tipo, ultimo_numero)
      VALUES (:empresaId, :tipo, 1)
      ON CONFLICT (empresa_id, tipo)
      DO UPDATE SET ultimo_numero = contador_numeracao.ultimo_numero + 1
      RETURNING ultimo_numero
      """;

  @PersistenceContext private EntityManager entityManager;

  @Override
  @Transactional(propagation = Propagation.MANDATORY)
  public int proximo(UUID empresaId, String tipo) {
    Number numero =
        (Number)
            entityManager
                .createNativeQuery(INCREMENTO)
                .setParameter("empresaId", empresaId)
                .setParameter("tipo", tipo)
                .getSingleResult();
    return numero.intValue();
  }
}
