package br.com.meunegocio360.core.venda.application;

import java.math.BigDecimal;
import java.util.UUID;

/** Linha enviada na criação ou edição; o preço é opcional e, ausente, vem do catálogo (RN-03). */
public record ItemPedido(UUID itemCatalogoId, BigDecimal quantidade, BigDecimal precoUnitario) {}
