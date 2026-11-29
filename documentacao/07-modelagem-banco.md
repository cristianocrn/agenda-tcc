# 7. Modelagem do banco de dados

> **Representação acadêmica simplificada.** O modelo e o DDL abaixo foram escritos a partir das entidades JPA e do esquema relacional do sistema comercial, mantendo apenas as entidades do núcleo de agendamento. **Não correspondem ao banco de dados completo utilizado em produção**, que possui muitas outras tabelas (por exemplo, relacionadas a estabelecimentos, planos, pagamentos, comunicação e administração) e colunas adicionais, inclusive o identificador do estabelecimento presente nas tabelas de dados do produto.

O diagrama entidade-relacionamento está em [diagramas/04-entidade-relacionamento.md](diagramas/04-entidade-relacionamento.md).

## 7.1 Entidades

| Entidade (tabela) | Descrição | Correspondência no código |
|---|---|---|
| `cliente` | Pessoa que agenda | `Cliente` |
| `unidade` | Unidade de atendimento do estabelecimento | `Unidade` |
| `profissional` | Quem atende; guarda jornada (início, fim) e intervalo entre horários | `Profissional` |
| `servico` | Serviço oferecido, com duração e preço | `Servico` |
| `profissional_servico` | Quais serviços cada profissional realiza (N:N) | Não incluída |
| `profissional_unidade` | Em quais unidades cada profissional atua (N:N) | Não incluída |
| `profissional_dia_trabalho` | Dias da semana em que o profissional trabalha (disponibilidade semanal) | Não incluída |
| `bloqueio_agenda_profissional` | Bloqueios pontuais: dia, horário isolado ou intervalo | `BloqueioAgendaProfissional` |
| `agendamento` | Reserva de um cliente com um profissional em uma unidade, data e período | `Agendamento` |
| `agendamento_servico` | Serviços do agendamento, com preço e duração da contratação | `AgendamentoServico` |

**Estabelecimento.** No modelo de dados, o estabelecimento físico é representado pela `unidade`. A separação entre estabelecimentos distintos (isolamento de dados) é um recurso do produto comercial, tratado conceitualmente em [15-diferenciais-tecnicos.md](15-diferenciais-tecnicos.md).

## 7.2 DDL simplificado (MySQL)

```sql
-- REPRESENTAÇÃO ACADÊMICA SIMPLIFICADA. Não é o banco de produção.

CREATE TABLE unidade (
    id        BIGINT       NOT NULL AUTO_INCREMENT,
    nome      VARCHAR(150) NOT NULL,
    endereco  VARCHAR(255) NULL,
    cidade    VARCHAR(120) NULL,
    ativo     TINYINT(1)   NOT NULL DEFAULT 1,
    PRIMARY KEY (id)
);

CREATE TABLE cliente (
    id        BIGINT       NOT NULL AUTO_INCREMENT,
    nome      VARCHAR(150) NOT NULL,
    email     VARCHAR(150) NULL,
    telefone  VARCHAR(30)  NULL,
    ativo     TINYINT(1)   NOT NULL DEFAULT 1,
    PRIMARY KEY (id)
);

CREATE TABLE profissional (
    id                         BIGINT       NOT NULL AUTO_INCREMENT,
    nome                       VARCHAR(150) NOT NULL,
    especialidade              VARCHAR(150) NULL,
    ativo                      TINYINT(1)   NOT NULL DEFAULT 1,
    hora_inicio                TIME         NULL,
    hora_fim                   TIME         NULL,
    intervalo_agendamento_min  INT          NULL,
    PRIMARY KEY (id),
    INDEX idx_profissional_ativo (ativo)
);

CREATE TABLE servico (
    id               BIGINT        NOT NULL AUTO_INCREMENT,
    nome             VARCHAR(150)  NOT NULL,
    duracao_minutos  INT           NOT NULL,
    preco            DECIMAL(10,2) NOT NULL,
    descricao        TEXT          NULL,
    ativo            TINYINT(1)    NOT NULL DEFAULT 1,
    PRIMARY KEY (id),
    INDEX idx_servico_ativo (ativo)
);

CREATE TABLE profissional_servico (
    profissional_id  BIGINT NOT NULL,
    servico_id       BIGINT NOT NULL,
    PRIMARY KEY (profissional_id, servico_id),
    FOREIGN KEY (profissional_id) REFERENCES profissional (id),
    FOREIGN KEY (servico_id)      REFERENCES servico (id)
);

CREATE TABLE profissional_unidade (
    profissional_id  BIGINT NOT NULL,
    unidade_id       BIGINT NOT NULL,
    PRIMARY KEY (profissional_id, unidade_id),
    FOREIGN KEY (profissional_id) REFERENCES profissional (id),
    FOREIGN KEY (unidade_id)      REFERENCES unidade (id)
);

-- dia_semana: 0 = domingo, 1 a 6 = segunda a sábado
CREATE TABLE profissional_dia_trabalho (
    id               BIGINT  NOT NULL AUTO_INCREMENT,
    profissional_id  BIGINT  NOT NULL,
    dia_semana       TINYINT NOT NULL,
    PRIMARY KEY (id),
    UNIQUE (profissional_id, dia_semana),
    FOREIGN KEY (profissional_id) REFERENCES profissional (id)
);

-- tipo_bloqueio: DIA, SLOT ou INTERVALO
CREATE TABLE bloqueio_agenda_profissional (
    id               BIGINT       NOT NULL AUTO_INCREMENT,
    profissional_id  BIGINT       NOT NULL,
    data_bloqueio    DATE         NOT NULL,
    hora_inicio      TIME         NULL,
    hora_fim         TIME         NULL,
    tipo_bloqueio    VARCHAR(20)  NOT NULL,
    observacao       VARCHAR(255) NULL,
    ativo            TINYINT(1)   NOT NULL DEFAULT 1,
    PRIMARY KEY (id),
    INDEX idx_bloqueio_profissional_data (profissional_id, data_bloqueio),
    FOREIGN KEY (profissional_id) REFERENCES profissional (id)
);

-- status: AGENDADO, CONFIRMADO, CANCELADO, CONCLUIDO, NAO_COMPARECEU
CREATE TABLE agendamento (
    id                BIGINT        NOT NULL AUTO_INCREMENT,
    cliente_id        BIGINT        NOT NULL,
    unidade_id        BIGINT        NOT NULL,
    profissional_id   BIGINT        NOT NULL,
    data_agendamento  DATE          NOT NULL,
    hora_inicio       TIME          NOT NULL,
    hora_fim          TIME          NOT NULL,
    status            VARCHAR(30)   NOT NULL,
    valor_total       DECIMAL(10,2) NOT NULL,
    observacao        VARCHAR(255)  NULL,
    PRIMARY KEY (id),
    INDEX idx_agendamento_cliente_data (cliente_id, data_agendamento),
    INDEX idx_agendamento_profissional_data_hora (profissional_id, data_agendamento, hora_inicio),
    FOREIGN KEY (cliente_id)      REFERENCES cliente (id),
    FOREIGN KEY (unidade_id)      REFERENCES unidade (id),
    FOREIGN KEY (profissional_id) REFERENCES profissional (id)
);

CREATE TABLE agendamento_servico (
    id               BIGINT        NOT NULL AUTO_INCREMENT,
    agendamento_id   BIGINT        NOT NULL,
    servico_id       BIGINT        NOT NULL,
    preco            DECIMAL(10,2) NOT NULL,
    duracao_minutos  INT           NOT NULL,
    PRIMARY KEY (id),
    INDEX idx_agendamento_servico_agendamento (agendamento_id),
    FOREIGN KEY (agendamento_id) REFERENCES agendamento (id),
    FOREIGN KEY (servico_id)     REFERENCES servico (id)
);
```

> Os índices do DDL acima são **simplificados** em relação às anotações das entidades JPA e ao esquema comercial (alguns índices auxiliares foram omitidos). O benefício de desempenho descrito em 7.3 é uma intenção de projeto; não foi medido.

## 7.3 Decisões de modelagem

- **Índice composto `(profissional_id, data_agendamento, hora_inicio)`**: acelera a consulta usada tanto no cálculo de disponibilidade quanto na verificação de conflito, que sempre filtram por profissional e data.
- **`hora_fim` gravada**: o término é calculado na criação (início mais a soma das durações) e armazenado, evitando recalcular a cada consulta de conflito.
- **`preco` e `duracao_minutos` em `agendamento_servico`**: congelam os valores da contratação, preservando o histórico.
- **Cancelamento lógico**: o agendamento cancelado permanece na tabela com status `CANCELADO` e é ignorado nas verificações de conflito e de disponibilidade.
- **Valores monetários em `DECIMAL(10,2)`** e `BigDecimal` no código, evitando erros de ponto flutuante.
- **Restrições de unicidade e chaves estrangeiras** em `profissional_dia_trabalho` e nas tabelas de associação reforçam a integridade no banco.

> O DDL acima não impede, por si só, duas reservas sobrepostas para o mesmo profissional (uma sobreposição de intervalos não é expressável por uma restrição `UNIQUE` simples). Essa garantia é tratada na camada de aplicação; ver [15-diferenciais-tecnicos.md](15-diferenciais-tecnicos.md).

Anterior: [6. Tecnologias](06-tecnologias.md) · Próximo: [8. Backend](08-backend.md).
