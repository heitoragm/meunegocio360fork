-- RF-BE-008: contas a receber e o livro de movimentos de caixa que a baixa alimenta.

-- A situação VENCIDA não é gravada: é derivada da data do vencimento no fuso da empresa (RN-03).
CREATE TABLE conta_receber (
    id                  UUID          NOT NULL,
    empresa_id          UUID          NOT NULL,
    cliente_id          UUID          NOT NULL,
    venda_id            UUID          NULL,
    origem              VARCHAR(15)   NOT NULL,
    -- Reservado a serviços futuros (ordem de serviço); sem FK porque o dado é de outro banco (RNF-090).
    origem_externa_id   UUID          NULL,
    descricao           VARCHAR(200)  COLLATE ci_ai NOT NULL,
    parcela_numero      SMALLINT      NULL,
    parcela_total       SMALLINT      NULL,
    valor               NUMERIC(12,2) NOT NULL,
    vencimento          DATE          NOT NULL,
    status              VARCHAR(10)   NOT NULL,
    data_pagamento      DATE          NULL,
    -- Incrementada a cada baixa: identifica o movimento de caixa vigente da conta (RN-07).
    sequencia_baixa     INTEGER       NOT NULL DEFAULT 0,
    cancelada_em        TIMESTAMP(6) WITH TIME ZONE NULL,
    cancelada_por       UUID          NULL,
    motivo_cancelamento VARCHAR(300)  NULL,
    criado_em           TIMESTAMP(6) WITH TIME ZONE NOT NULL,
    atualizado_em       TIMESTAMP(6) WITH TIME ZONE NOT NULL,
    versao              BIGINT        NOT NULL,
    CONSTRAINT pk_conta_receber PRIMARY KEY (id),
    CONSTRAINT fk_conta_receber_empresa FOREIGN KEY (empresa_id) REFERENCES empresa (id),
    CONSTRAINT fk_conta_receber_cliente FOREIGN KEY (cliente_id) REFERENCES cliente (id),
    CONSTRAINT fk_conta_receber_venda FOREIGN KEY (venda_id) REFERENCES venda (id),
    CONSTRAINT fk_conta_receber_cancelada_por FOREIGN KEY (cancelada_por) REFERENCES usuario (id),
    CONSTRAINT uk_conta_receber_venda_parcela UNIQUE (venda_id, parcela_numero),
    CONSTRAINT ck_conta_receber_origem CHECK (origem IN ('MANUAL', 'VENDA')),
    CONSTRAINT ck_conta_receber_origem_venda CHECK ((origem = 'VENDA') = (venda_id IS NOT NULL)),
    CONSTRAINT ck_conta_receber_status CHECK (status IN ('ABERTA', 'PAGA', 'CANCELADA')),
    CONSTRAINT ck_conta_receber_valor CHECK (valor > 0),
    CONSTRAINT ck_conta_receber_parcela CHECK (
        (parcela_numero IS NULL AND parcela_total IS NULL)
        OR (parcela_numero IS NOT NULL AND parcela_total IS NOT NULL
            AND parcela_numero BETWEEN 1 AND parcela_total)),
    CONSTRAINT ck_conta_receber_pagamento CHECK ((status = 'PAGA') = (data_pagamento IS NOT NULL)),
    CONSTRAINT ck_conta_receber_cancelamento CHECK (
        status <> 'CANCELADA'
        OR (cancelada_em IS NOT NULL AND cancelada_por IS NOT NULL
            AND motivo_cancelamento IS NOT NULL))
);

CREATE INDEX idx_conta_receber_empresa_status_vencimento
    ON conta_receber (empresa_id, status, vencimento);
CREATE INDEX idx_conta_receber_empresa_cliente ON conta_receber (empresa_id, cliente_id);
CREATE INDEX idx_conta_receber_venda ON conta_receber (venda_id);
CREATE INDEX idx_conta_receber_cliente ON conta_receber (cliente_id);

-- Livro de caixa append-only (exposto por RF-BE-010). Exceção justificada ao RNF-BE-22: sem
-- atualizado_em e versao, porque o movimento nunca é alterado; o estorno cria o lançamento oposto.
CREATE TABLE movimento_caixa (
    id                   UUID          NOT NULL,
    empresa_id           UUID          NOT NULL,
    tipo                 VARCHAR(7)    NOT NULL,
    valor                NUMERIC(12,2) NOT NULL,
    data_movimento       DATE          NOT NULL,
    descricao            VARCHAR(200)  NOT NULL,
    origem               VARCHAR(15)   NOT NULL,
    conta_receber_id     UUID          NULL,
    sequencia_baixa      INTEGER       NULL,
    estorna_movimento_id UUID          NULL,
    criado_por           UUID          NOT NULL,
    criado_em            TIMESTAMP(6) WITH TIME ZONE NOT NULL,
    CONSTRAINT pk_movimento_caixa PRIMARY KEY (id),
    CONSTRAINT fk_movimento_caixa_empresa FOREIGN KEY (empresa_id) REFERENCES empresa (id),
    CONSTRAINT fk_movimento_caixa_conta_receber
        FOREIGN KEY (conta_receber_id) REFERENCES conta_receber (id),
    CONSTRAINT fk_movimento_caixa_estorna
        FOREIGN KEY (estorna_movimento_id) REFERENCES movimento_caixa (id),
    CONSTRAINT fk_movimento_caixa_criado_por FOREIGN KEY (criado_por) REFERENCES usuario (id),
    CONSTRAINT ck_movimento_caixa_tipo CHECK (tipo IN ('ENTRADA', 'SAIDA')),
    CONSTRAINT ck_movimento_caixa_valor CHECK (valor > 0),
    CONSTRAINT ck_movimento_caixa_origem CHECK (
        origem IN ('MANUAL', 'CONTA_RECEBER', 'CONTA_PAGAR', 'ESTORNO')),
    -- Dois movimentos para a mesma baixa são impossíveis, mesmo em baixas concorrentes (RN-07).
    CONSTRAINT uk_movimento_caixa_conta_sequencia UNIQUE (conta_receber_id, sequencia_baixa),
    -- Um movimento só é estornado uma vez (RN-08).
    CONSTRAINT uk_movimento_caixa_estorna UNIQUE (estorna_movimento_id)
);

CREATE INDEX idx_movimento_caixa_empresa_data ON movimento_caixa (empresa_id, data_movimento);
CREATE INDEX idx_movimento_caixa_empresa_tipo_data
    ON movimento_caixa (empresa_id, tipo, data_movimento);

CREATE FUNCTION rejeitar_alteracao_de_movimento_caixa() RETURNS trigger AS $$
BEGIN
    RAISE EXCEPTION 'movimento_caixa é append-only: % não é permitido', TG_OP;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_movimento_caixa_imutavel
    BEFORE UPDATE OR DELETE ON movimento_caixa
    FOR EACH ROW EXECUTE FUNCTION rejeitar_alteracao_de_movimento_caixa();
