# Diagrama entidade-relacionamento

Modelo **acadêmico simplificado**, derivado do esquema do sistema comercial. Não representa o banco completo de produção. O DDL correspondente está em [07-modelagem-banco.md](../07-modelagem-banco.md).

```mermaid
erDiagram
    CLIENTE ||--o{ AGENDAMENTO : "realiza"
    UNIDADE ||--o{ AGENDAMENTO : "recebe"
    PROFISSIONAL ||--o{ AGENDAMENTO : "atende"
    AGENDAMENTO ||--|{ AGENDAMENTO_SERVICO : "contém"
    SERVICO ||--o{ AGENDAMENTO_SERVICO : "compõe"
    PROFISSIONAL ||--o{ PROFISSIONAL_SERVICO : "realiza"
    SERVICO ||--o{ PROFISSIONAL_SERVICO : "é realizado por"
    PROFISSIONAL ||--o{ PROFISSIONAL_UNIDADE : "atua em"
    UNIDADE ||--o{ PROFISSIONAL_UNIDADE : "tem"
    PROFISSIONAL ||--o{ PROFISSIONAL_DIA_TRABALHO : "trabalha em"
    PROFISSIONAL ||--o{ BLOQUEIO_AGENDA_PROFISSIONAL : "possui"

    CLIENTE {
        bigint id PK
        varchar nome
        varchar email
        varchar telefone
        boolean ativo
    }
    UNIDADE {
        bigint id PK
        varchar nome
        varchar endereco
        varchar cidade
        boolean ativo
    }
    PROFISSIONAL {
        bigint id PK
        varchar nome
        varchar especialidade
        boolean ativo
        time hora_inicio
        time hora_fim
        int intervalo_agendamento_min
    }
    SERVICO {
        bigint id PK
        varchar nome
        int duracao_minutos
        decimal preco
        boolean ativo
    }
    PROFISSIONAL_SERVICO {
        bigint profissional_id PK, FK
        bigint servico_id PK, FK
    }
    PROFISSIONAL_UNIDADE {
        bigint profissional_id PK, FK
        bigint unidade_id PK, FK
    }
    PROFISSIONAL_DIA_TRABALHO {
        bigint id PK
        bigint profissional_id FK
        tinyint dia_semana
    }
    BLOQUEIO_AGENDA_PROFISSIONAL {
        bigint id PK
        bigint profissional_id FK
        date data_bloqueio
        time hora_inicio
        time hora_fim
        varchar tipo_bloqueio
        boolean ativo
    }
    AGENDAMENTO {
        bigint id PK
        bigint cliente_id FK
        bigint unidade_id FK
        bigint profissional_id FK
        date data_agendamento
        time hora_inicio
        time hora_fim
        varchar status
        decimal valor_total
        varchar observacao
    }
    AGENDAMENTO_SERVICO {
        bigint id PK
        bigint agendamento_id FK
        bigint servico_id FK
        decimal preco
        int duracao_minutos
    }
```

`dia_semana` usa 0 para domingo e 1 a 6 de segunda a sábado, como em `ProfessionalCatalogService` e `AppointmentService`.
