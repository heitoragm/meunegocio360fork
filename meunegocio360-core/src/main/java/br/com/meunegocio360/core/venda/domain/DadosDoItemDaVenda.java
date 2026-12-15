package br.com.meunegocio360.core.venda.domain;

import java.math.BigDecimal;
import java.util.UUID;

/**
 * Linha da venda já com o snapshot do catálogo (RN-05): código, nome, tipo, unidade e o preço
 * praticado no momento. Nada aqui muda se o catálogo mudar depois.
 */
public record DadosDoItemDaVenda(
    UUID itemCatalogoId,
    String codigo,
    String nome,
    String tipo,
    String unidade,
    BigDecimal quantidade,
    BigDecimal precoUnitario) {}
