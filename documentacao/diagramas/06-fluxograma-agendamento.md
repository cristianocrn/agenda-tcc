# Fluxograma: criação do agendamento no servidor

Ordem das validações executadas por `AppointmentService.create` (versão acadêmica, que preserva a ordem do método original para essas regras). Os rótulos de erro são **resumos**: o código usa mensagens distintas (por exemplo, jornada não configurada e horário fora da jornada, e uma mensagem para cada tipo de bloqueio). Cada recusa interrompe o processo sem gravar nada.

```mermaid
flowchart TD
    A([Início: POST /api/appointments]) --> B{Dados completos?<br/>cliente, unidade, profissional,<br/>data, horário e serviços}
    B -- Não --> E1[400 Dados do agendamento incompletos]
    B -- Sim --> C{Serviços repetidos?}
    C -- Sim --> E2[400 serviceIds duplicados]
    C -- Não --> D{Cliente, unidade, profissional ativo<br/>e serviços ativos existem?}
    D -- Não --> E3[404 Não encontrado]
    D -- Sim --> F{Profissional atende<br/>na unidade?}
    F -- Não --> E4[400 Profissional não atende nesta unidade]
    F -- Sim --> G{Profissional realiza<br/>todos os serviços?}
    G -- Não --> E5[400 Profissional não atende o serviço]
    G -- Sim --> H{Trabalha neste dia<br/>da semana?}
    H -- Não --> E6[400 Profissional não atende neste dia]
    H -- Sim --> I[Calcula o horário final:<br/>início + soma das durações]
    I --> J{Dentro da jornada<br/>do profissional?}
    J -- Não --> E7[400 Horário fora da jornada]
    J -- Sim --> K{Conflita com bloqueio de agenda?<br/>dia, slot ou intervalo}
    K -- Sim --> E8[400 Bloqueio do profissional]
    K -- Não --> L{Sobrepõe outro agendamento<br/>não cancelado?}
    L -- Sim --> E9[400 Já existe agendamento neste horário]
    L -- Não --> M[Cria o agendamento com status AGENDADO,<br/>valor total e itens de serviço]
    M --> N([201 Created])

    classDef erro fill:#fdecea,stroke:#c0392b,color:#7b241c;
    class E1,E2,E3,E4,E5,E6,E7,E8,E9 erro;
```

No produto comercial, antes dessas validações há ainda a verificação da janela de agendamento e a serialização por profissional (ver [15-diferenciais-tecnicos.md](../15-diferenciais-tecnicos.md)), e a recusa por contenção resulta em `409 Agenda ocupada no momento, tente novamente.`
