package br.com.meunegocio360.core.contasreceber.application;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

/** Campos informados pelo financeiro no lançamento e na edição de uma conta (RN-02). */
public record DadosDaConta(
    UUID clienteId, String descricao, BigDecimal valor, LocalDate vencimento) {}
