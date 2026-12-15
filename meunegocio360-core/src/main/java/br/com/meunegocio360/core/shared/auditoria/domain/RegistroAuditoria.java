package br.com.meunegocio360.core.shared.auditoria.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Objects;
import java.util.UUID;

/**
 * Registro imutável da trilha de auditoria (RF-BE-007, RN-12), reutilizado pelos requisitos
 * financeiros. Só existe criação: sem setters, sem versão, e o banco rejeita UPDATE e DELETE. O
 * {@code detalhe} é um texto curto (como o motivo) e NUNCA contém dados pessoais (RNF-025).
 */
@Entity
@Table(name = "registro_auditoria")
public class RegistroAuditoria {

  @Id private UUID id;

  @Column(name = "empresa_id", nullable = false, updatable = false)
  private UUID empresaId;

  @Column(nullable = false, length = 30, updatable = false)
  private String entidade;

  @Column(name = "entidade_id", nullable = false, updatable = false)
  private UUID entidadeId;

  @Column(nullable = false, length = 40, updatable = false)
  private String acao;

  @Column(name = "usuario_id", nullable = false, updatable = false)
  private UUID usuarioId;

  @Column(name = "ocorrido_em", nullable = false, updatable = false)
  private Instant ocorridoEm;

  @Column(length = 300, updatable = false)
  private String detalhe;

  protected RegistroAuditoria() {}

  public static RegistroAuditoria de(
      UUID empresaId,
      String entidade,
      UUID entidadeId,
      String acao,
      UUID usuarioId,
      String detalhe,
      Instant agora) {
    RegistroAuditoria registro = new RegistroAuditoria();
    registro.id = UUID.randomUUID();
    registro.empresaId = Objects.requireNonNull(empresaId);
    registro.entidade = Objects.requireNonNull(entidade);
    registro.entidadeId = Objects.requireNonNull(entidadeId);
    registro.acao = Objects.requireNonNull(acao);
    registro.usuarioId = Objects.requireNonNull(usuarioId);
    registro.detalhe = detalhe;
    registro.ocorridoEm = agora.truncatedTo(ChronoUnit.MICROS);
    return registro;
  }

  public UUID getId() {
    return id;
  }

  public UUID getEmpresaId() {
    return empresaId;
  }

  public String getEntidade() {
    return entidade;
  }

  public UUID getEntidadeId() {
    return entidadeId;
  }

  public String getAcao() {
    return acao;
  }

  public UUID getUsuarioId() {
    return usuarioId;
  }

  public Instant getOcorridoEm() {
    return ocorridoEm;
  }

  public String getDetalhe() {
    return detalhe;
  }
}
