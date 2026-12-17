package br.com.meunegocio360.core.contasreceber.application;

import br.com.meunegocio360.core.cliente.application.ClienteNaoEncontradoException;
import br.com.meunegocio360.core.cliente.application.ConsultarCliente;
import br.com.meunegocio360.core.cliente.application.FichaDoCliente;
import java.util.UUID;
import org.springframework.stereotype.Component;

/** RN-02: o cliente da conta é um cliente ativo da empresa, lido pelo caso de uso público. */
@Component
class ValidadorDeClienteDaConta {

  private final ConsultarCliente consultarCliente;

  ValidadorDeClienteDaConta(ConsultarCliente consultarCliente) {
    this.consultarCliente = consultarCliente;
  }

  void exigirAtivo(UUID clienteId) {
    FichaDoCliente cliente;
    try {
      cliente = consultarCliente.executar(clienteId);
    } catch (ClienteNaoEncontradoException erro) {
      throw new ClienteDaContaInvalidoException();
    }
    if (!cliente.ativo()) {
      throw new ClienteDaContaInvalidoException();
    }
  }
}
