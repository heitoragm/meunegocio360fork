-- RF-BE-002: empresa da instalação. É a única tabela de negócio sem empresa_id (RNF-BE-26).
CREATE TABLE empresa (
    id            UUID         NOT NULL,
    razao_social  VARCHAR(150) NOT NULL,
    nome_fantasia VARCHAR(150) NULL,
    cnpj          VARCHAR(14)  NOT NULL,
    email         VARCHAR(160) NULL,
    telefone      VARCHAR(11)  NULL,
    fuso_horario  VARCHAR(50)  NOT NULL DEFAULT 'America/Sao_Paulo',
    moeda         VARCHAR(3)   NOT NULL DEFAULT 'BRL',
    ativa         BOOLEAN      NOT NULL DEFAULT TRUE,
    criado_em     TIMESTAMP(6) WITH TIME ZONE NOT NULL,
    atualizado_em TIMESTAMP(6) WITH TIME ZONE NOT NULL,
    versao        BIGINT       NOT NULL,
    CONSTRAINT pk_empresa PRIMARY KEY (id),
    CONSTRAINT uk_empresa_cnpj UNIQUE (cnpj),
    CONSTRAINT ck_empresa_cnpj CHECK (cnpj ~ '^[0-9]{14}$'),
    CONSTRAINT ck_empresa_telefone CHECK (telefone IS NULL OR telefone ~ '^[0-9]{10,11}$'),
    CONSTRAINT ck_empresa_moeda CHECK (moeda IN ('BRL'))
);

-- No máximo uma empresa ativa (RN-02), garantido pelo banco e não só pela aplicação: o índice
-- único parcial contém apenas as linhas ativas, então uma segunda empresa ativa viola a unicidade.
CREATE UNIQUE INDEX uk_empresa_ativa_unica ON empresa (ativa) WHERE ativa;
