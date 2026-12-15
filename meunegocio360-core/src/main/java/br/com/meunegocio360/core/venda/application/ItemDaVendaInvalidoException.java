package br.com.meunegocio360.core.venda.application;

import br.com.meunegocio360.core.shared.web.ApiException;
import br.com.meunegocio360.core.shared.web.GlobalExceptionHandler.ErroDeCampo;
import java.util.List;
import org.springframework.http.HttpStatus;

/**
 * RN-02: item de catálogo inexistente na empresa ou inativo; aponta a linha em {@code errors[]}.
 */
public class ItemDaVendaInvalidoException extends ApiException {

  public ItemDaVendaInvalidoException(int indiceDaLinha) {
    super(
        HttpStatus.UNPROCESSABLE_CONTENT,
        "ITEM_INVALID",
        "item-invalido",
        "Item inválido",
        "O item informado não existe ou está inativo.",
        List.of(
            new ErroDeCampo(
                "itens[" + indiceDaLinha + "].itemCatalogoId",
                "deve ser um item ativo do catálogo da empresa")));
  }
}
