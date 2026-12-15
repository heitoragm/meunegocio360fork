package br.com.meunegocio360.core.venda.domain;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

/** O que a geração das contas a receber precisa saber da venda recém-confirmada. */
public record VendaConfirmada(
    UUID empresaId,
    UUID vendaId,
    UUID clienteId,
    int numero,
    LocalDate dataVenda,
    BigDecimal total,
    UUID usuarioId) {}
