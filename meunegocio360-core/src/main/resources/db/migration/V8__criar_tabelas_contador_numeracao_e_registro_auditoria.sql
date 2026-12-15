-- RF-BE-007: componentes transversais reutilizados pelos requisitos financeiros.

-- Numeração sequencial por empresa e tipo (RN-09). O incremento é atômico no próprio banco
-- (INSERT ... ON CONFLICT DO UPDATE), nunca por leitura e soma em memória. Tabela de controle:
-- não tem criado_em/atualizado_em/versao, pois a linha só é alterada pelo incremento atômico.
CREATE TABLE contador_numeracao (
    empresa_id    UUID        NOT NULL,
    tipo          VARCHAR(20) NOT NULL,
    ultimo_numero INTEGER     NOT NULL,
    CONSTRAINT pk_contador_numeracao PRIMARY KEY (empresa_id, tipo),
    CONSTRAINT fk_contador_numeracao_empresa FOREIGN KEY (empresa_id) REFERENCES empresa (id),
    CONSTRAINT ck_contador_numeracao_ultimo CHECK (ultimo_numero > 0)
);

-- Trilha de auditoria append-only (RN-12). Exceção justificada ao RNF-BE-22: sem atualizado_em e
-- versao, porque a tabela nunca é alterada. Não guarda dados pessoais (RNF-025).
CREATE TABLE registro_auditoria (
    id          UUID         NOT NULL,
    empresa_id  UUID         NOT NULL,
    entidade    VARCHAR(30)  NOT NULL,
    entidade_id UUID         NOT NULL,
    acao        VARCHAR(40)  NOT NULL,
    usuario_id  UUID         NOT NULL,
    ocorrido_em TIMESTAMP(6) WITH TIME ZONE NOT NULL,
    detalhe     VARCHAR(300) NULL,
    CONSTRAINT pk_registro_auditoria PRIMARY KEY (id),
    CONSTRAINT fk_registro_auditoria_empresa FOREIGN KEY (empresa_id) REFERENCES empresa (id),
    CONSTRAINT fk_registro_auditoria_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id)
);

CREATE INDEX idx_registro_auditoria_entidade
    ON registro_auditoria (empresa_id, entidade, entidade_id, ocorrido_em);

-- O banco reforça a imutabilidade: nenhum UPDATE ou DELETE é aceito.
CREATE FUNCTION rejeitar_alteracao_de_auditoria() RETURNS trigger AS $$
BEGIN
    RAISE EXCEPTION 'registro_auditoria é append-only: % não é permitido', TG_OP;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_registro_auditoria_imutavel
    BEFORE UPDATE OR DELETE ON registro_auditoria
    FOR EACH ROW EXECUTE FUNCTION rejeitar_alteracao_de_auditoria();
