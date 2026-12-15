package br.com.meunegocio360.core.venda.application;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/** Dados editáveis do rascunho; {@code dataVenda} nula significa "hoje" no fuso da empresa. */
public record DadosDaVenda(
    UUID clienteId, LocalDate dataVenda, String observacao, List<ItemPedido> itens) {}
