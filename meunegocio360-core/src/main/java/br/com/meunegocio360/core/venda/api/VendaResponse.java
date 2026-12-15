package br.com.meunegocio360.core.venda.api;

import br.com.meunegocio360.core.venda.application.FichaDaVenda;
import br.com.meunegocio360.core.venda.domain.ResumoDaConta;
import br.com.meunegocio360.core.venda.domain.StatusVenda;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/**
 * Venda como exposta na API (RNF-BE-02), sem empresa_id. Valores monetários e quantidades são
 * decimais em string (RNF-033); instantes em ISO 8601 UTC; datas de negócio em AAAA-MM-DD.
 */
public record VendaResponse(
    @Schema(example = "0b6c3f4e-8d21-4a77-9c1e-5a2d7e9f1a30") UUID id,
    @Schema(example = "128", description = "Nulo enquanto for rascunho") Integer numero,
    @Schema(example = "CONFIRMADA") StatusVenda status,
    ClienteDaVendaResponse cliente,
    @Schema(example = "2026-12-10") LocalDate dataVenda,
    @Schema(example = "Entrega na loja") String observacao,
    List<ItemDaVendaResponse> itens,
    @Schema(example = "224.75", description = "Calculado no servidor, 2 casas") String total,
    @Schema(example = "2026-12-10T14:30:00Z") Instant confirmadaEm,
    UsuarioResponse confirmadaPor,
    Instant canceladaEm,
    UsuarioResponse canceladaPor,
    @Schema(example = "Cliente desistiu da compra") String motivoCancelamento,
    @Schema(description = "Resumo das contas geradas; nunca traz dados de pagamento")
        List<ContaReceberResumoResponse> contasReceber,
    List<EventoResponse> historico,
    @Schema(example = "2026-12-10T14:20:00Z") Instant criadoEm,
    @Schema(example = "2026-12-10T14:30:00Z") Instant atualizadoEm,
    @Schema(example = "2") long versao) {

  public record ClienteDaVendaResponse(
      @Schema(example = "6c1f0a52-3b7e-4f0e-9a3e-2f7a1d5b8c90") UUID id,
      @Schema(example = "Maria da Silva") String nome,
      @Schema(example = "52998224725") String documento) {}

  public record ItemDaVendaResponse(
      @Schema(example = "c5d1b7a2-1f3e-4b6a-8c9d-0e1f2a3b4c5d") UUID id,
      @Schema(example = "9d3e7c10-5c2a-4a8e-8d1b-3a9f6e2b7c44") UUID itemCatalogoId,
      @Schema(example = "MSE-01") String codigo,
      @Schema(example = "Mouse sem fio") String nome,
      @Schema(example = "PRODUTO") String tipo,
      @Schema(example = "UN") String unidade,
      @Schema(example = "2.500", description = "Decimal em string, 3 casas") String quantidade,
      @Schema(example = "89.90", description = "Preço praticado, 2 casas") String precoUnitario,
      @Schema(example = "224.75") String total) {}

  public record UsuarioResponse(
      @Schema(example = "a1b2c3d4-0000-4000-8000-000000000001") UUID id,
      @Schema(example = "Carlos Operador") String nome) {}

  public record ContaReceberResumoResponse(
      @Schema(example = "e7f8a9b0-1111-4222-8333-444455556666") UUID id,
      @Schema(example = "1") int parcela,
      @Schema(example = "3") int totalParcelas,
      @Schema(example = "100.00") String valor,
      @Schema(example = "2027-01-10") LocalDate vencimento) {}

  public record EventoResponse(
      @Schema(example = "VENDA_CONFIRMADA") String acao,
      @Schema(example = "Carlos Operador") String usuario,
      @Schema(example = "2026-12-10T14:30:00Z") Instant ocorridoEm,
      @Schema(example = "Cliente desistiu da compra") String detalhe) {}

  static VendaResponse de(FichaDaVenda ficha) {
    return new VendaResponse(
        ficha.id(),
        ficha.numero(),
        ficha.status(),
        new ClienteDaVendaResponse(
            ficha.cliente().id(), ficha.cliente().nome(), ficha.cliente().documento()),
        ficha.dataVenda(),
        ficha.observacao(),
        ficha.itens().stream()
            .map(i ->
                new ItemDaVendaResponse(
                    i.id(),
                    i.itemCatalogoId(),
                    i.codigo(),
                    i.nome(),
                    i.tipo(),
                    i.unidade(),
                    CamposDaVenda.quantidade(i.quantidade()),
                    CamposDaVenda.dinheiro(i.precoUnitario()),
                    CamposDaVenda.dinheiro(i.total())))
            .toList(),
        CamposDaVenda.dinheiro(ficha.total()),
        ficha.confirmadaEm(),
        usuario(ficha.confirmadaPor()),
        ficha.canceladaEm(),
        usuario(ficha.canceladaPor()),
        ficha.motivoCancelamento(),
        ficha.contasReceber().stream().map(VendaResponse::conta).toList(),
        ficha.historico().stream()
            .map(e -> new EventoResponse(e.acao(), e.usuario(), e.ocorridoEm(), e.detalhe()))
            .toList(),
        ficha.criadoEm(),
        ficha.atualizadoEm(),
        ficha.versao());
  }

  private static UsuarioResponse usuario(FichaDaVenda.UsuarioDaFicha usuario) {
    return usuario == null ? null : new UsuarioResponse(usuario.id(), usuario.nome());
  }

  private static ContaReceberResumoResponse conta(ResumoDaConta conta) {
    return new ContaReceberResumoResponse(
        conta.id(),
        conta.parcela(),
        conta.totalDeParcelas(),
        CamposDaVenda.dinheiro(conta.valor()),
        conta.vencimento());
  }
}
