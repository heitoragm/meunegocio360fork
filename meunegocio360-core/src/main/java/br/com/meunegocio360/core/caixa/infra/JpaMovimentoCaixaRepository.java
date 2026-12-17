package br.com.meunegocio360.core.caixa.infra;

import br.com.meunegocio360.core.caixa.domain.MovimentoCaixa;
import br.com.meunegocio360.core.caixa.domain.MovimentoCaixaRepository;
import java.util.UUID;
import org.springframework.data.repository.Repository;

/** Implementação Spring Data JPA da porta {@link MovimentoCaixaRepository}. */
interface JpaMovimentoCaixaRepository
    extends Repository<MovimentoCaixa, UUID>, MovimentoCaixaRepository {}
