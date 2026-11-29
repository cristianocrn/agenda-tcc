# Diagrama de arquitetura

Visão geral dos componentes do sistema de agendamento. As caixas tracejadas são módulos do produto comercial que **não** fazem parte deste repositório e aparecem apenas para situar a arquitetura (ver [15-diferenciais-tecnicos.md](../15-diferenciais-tecnicos.md)).

```mermaid
flowchart LR
    subgraph Cliente["Aplicação do usuário (React Native + Expo)"]
        UI["Telas e componentes<br/>(Expo Router)"]
        SVC["Camada de serviços<br/>(appointmentsService, professionalsService...)"]
        HTTP["Cliente HTTP<br/>(apiClient)"]
        UI --> SVC --> HTTP
    end

    subgraph API["API REST (Spring Boot)"]
        CTRL["Controllers REST<br/>(application)"]
        SRV["Services e regras de negócio<br/>(application)"]
        DOM["Domínio: entidades, enums, exceções<br/>(domain)"]
        REPO["Repositories Spring Data JPA<br/>(infra)"]
        ERR["ApiExceptionHandler<br/>(tratamento centralizado de erros)"]
        CTRL --> SRV --> REPO
        SRV --> DOM
        REPO --> DOM
        CTRL -.-> ERR
    end

    DB[("MySQL")]

    HTTP -- "HTTPS / JSON" --> CTRL
    REPO -- "JPA / JDBC" --> DB

    subgraph Omitidos["Módulos do produto comercial (não incluídos)"]
        PAY["Pagamentos digitais"]:::omit
        MSG["Comunicação automatizada"]:::omit
        TEN["Isolamento entre estabelecimentos"]:::omit
        ADM["Administração da plataforma"]:::omit
    end
    SRV -.-> PAY
    SRV -.-> MSG
    CTRL -.-> TEN
    CTRL -.-> ADM

    classDef omit stroke-dasharray: 5 5,fill:#f5f5f5,color:#555;
```

**Camadas do backend** (pacotes `br.com.cristiano.api`): `application` (controllers, services, DTOs), `domain` (entidades, enums, exceções) e `infra` (repositories).
