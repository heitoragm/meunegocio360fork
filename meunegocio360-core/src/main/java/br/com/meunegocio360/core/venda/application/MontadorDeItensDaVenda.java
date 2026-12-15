package br.com.meunegocio360.core.venda.application;

import br.com.meunegocio360.core.catalogo.application.ConsultarItemCatalogo;
import br.com.meunegocio360.core.catalogo.application.FichaDoItem;
import br.com.meunegocio360.core.catalogo.application.ItemNaoEncontradoException;
import br.com.meunegocio360.core.cliente.application.ClienteNaoEncontradoException;
import br.com.meunegocio360.core.cliente.application.ConsultarCliente;
import br.com.meunegocio360.core.cliente.application.FichaDoCliente;
import br.com.meunegocio360.core.venda.domain.CalculoDaVenda;
import br.com.meunegocio360.core.venda.domain.DadosDoItemDaVenda;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Component;

/**
 * Valida cliente e itens (RN-02) e monta as linhas com o snapshot do catálogo (RN-05). Usa só os
 * casos de uso públicos de {@code cliente} e {@code catalogo} (RNF-BE-05): clientes e itens de
 * outra empresa não existem para eles, então caem em {@code CUSTOMER_INVALID} e {@code
 * ITEM_INVALID}. É chamado na criação, na edição e de novo na confirmação.
 */
@Component
class MontadorDeItensDaVenda {

  private final ConsultarCliente consultarCliente;
  private final ConsultarItemCatalogo consultarItem;

  MontadorDeItensDaVenda(ConsultarCliente consultarCliente, ConsultarItemCatalogo consultarItem) {
    this.consultarCliente = consultarCliente;
    this.consultarItem = consultarItem;
  }

  void validarCliente(UUID clienteId) {
    FichaDoCliente cliente;
    try {
      cliente = consultarCliente.executar(clienteId);
    } catch (ClienteNaoEncontradoException erro) {
      throw new ClienteDaVendaInvalidoException();
    }
    if (!cliente.ativo()) {
      throw new ClienteDaVendaInvalidoException();
    }
  }

  List<DadosDoItemDaVenda> montar(List<ItemPedido> linhas) {
    List<DadosDoItemDaVenda> itens = new ArrayList<>(linhas.size());
    for (int i = 0; i < linhas.size(); i++) {
      ItemPedido linha = linhas.get(i);
      FichaDoItem item = buscarItemAtivo(linha.itemCatalogoId(), i);
      BigDecimal preco = linha.precoUnitario() != null ? linha.precoUnitario() : item.preco();
      itens.add(
          new DadosDoItemDaVenda(
              item.id(),
              item.codigo(),
              item.nome(),
              item.tipo().name(),
              item.unidade(),
              linha.quantidade(),
              preco));
    }
    conferirLimites(itens);
    return itens;
  }

  /**
   * Na confirmação: o mesmo cliente e os mesmos itens (agora lidos do snapshot da venda) precisam
   * continuar ativos (RN-02). O snapshot de preço e nome NÃO é refeito.
   */
  void revalidar(UUID clienteId, List<UUID> itensCatalogo) {
    validarCliente(clienteId);
    for (int i = 0; i < itensCatalogo.size(); i++) {
      buscarItemAtivo(itensCatalogo.get(i), i);
    }
  }

  /** Falha antes de gravar, com o erro de negócio e não com o do banco (RN-04). */
  private void conferirLimites(List<DadosDoItemDaVenda> itens) {
    try {
      CalculoDaVenda.calcular(itens);
    } catch (CalculoDaVenda.LimiteExcedidoException erro) {
      throw new TotalDaVendaExcedidoException();
    }
  }

  private FichaDoItem buscarItemAtivo(UUID itemCatalogoId, int indiceDaLinha) {
    FichaDoItem item;
    try {
      item = consultarItem.executar(itemCatalogoId);
    } catch (ItemNaoEncontradoException erro) {
      throw new ItemDaVendaInvalidoException(indiceDaLinha);
    }
    if (!item.ativo()) {
      throw new ItemDaVendaInvalidoException(indiceDaLinha);
    }
    return item;
  }
}
