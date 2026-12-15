package br.com.meunegocio360.core.venda.domain;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

/** Resumo de uma conta a receber da venda: nunca traz dados de pagamento (RF-BE-007, RN-08). */
public record ResumoDaConta(
    UUID id, int parcela, int totalDeParcelas, BigDecimal valor, LocalDate vencimento) {}
