# Diagrama de classes simplificado

Classes do núcleo de agendamento presentes em [`backend/`](../../backend/). Os atributos são os das versões acadêmicas (ver [backend/README.md](../../backend/README.md)).

## Domínio

```mermaid
classDiagram
    direction LR

    class Cliente {
        Long id
        String nome
        String email
        String telefone
        Boolean ativo
    }
    class Unidade {
        Long id
        String nome
        String endereco
        String cidade
        Boolean ativo
    }
    class Profissional {
        Long id
        String nome
        String especialidade
        Boolean ativo
        LocalTime horaInicio
        LocalTime horaFim
        Integer intervaloAgendamentoMin
    }
    class Servico {
        Long id
        String nome
        Integer duracaoMinutos
        BigDecimal preco
        Boolean ativo
    }
    class Agendamento {
        Long id
        LocalDate dataAgendamento
        LocalTime horaInicio
        LocalTime horaFim
        StatusAgendamento status
        BigDecimal valorTotal
        String observacao
    }
    class AgendamentoServico {
        Long id
        BigDecimal preco
        Integer duracaoMinutos
    }
    class BloqueioAgendaProfissional {
        Long id
        LocalDate dataBloqueio
        LocalTime horaInicio
        LocalTime horaFim
        TipoBloqueioAgenda tipoBloqueio
        Boolean ativo
    }
    class StatusAgendamento {
        <<enumeration>>
        AGENDADO
        CONFIRMADO
        CANCELADO
        CONCLUIDO
        NAO_COMPARECEU
    }
    class TipoBloqueioAgenda {
        <<enumeration>>
        DIA
        SLOT
        INTERVALO
    }

    Cliente "1" --> "0..*" Agendamento
    Unidade "1" --> "0..*" Agendamento
    Profissional "1" --> "0..*" Agendamento
    Profissional "1" --> "0..*" BloqueioAgendaProfissional
    Agendamento "1" *-- "1..*" AgendamentoServico
    Servico "1" --> "0..*" AgendamentoServico
    Agendamento --> StatusAgendamento
    BloqueioAgendaProfissional --> TipoBloqueioAgenda
```

A associação entre profissionais e serviços, entre profissionais e unidades e os dias de trabalho são tabelas próprias, descritas em [07-modelagem-banco.md](../07-modelagem-banco.md); suas entidades não estão incluídas neste repositório.

## Camadas de aplicação

```mermaid
classDiagram
    direction TB

    class AppointmentController {
        +create(request)
        +findById(id)
        +history(customerId)
        +cancel(id)
        +updateStatus(id, request)
    }
    class ProfessionalController {
        +findAvailableSlots(id, date, serviceIds)
    }
    class AppointmentService {
        +create(request)
        +cancel(id)
        +updateStatus(id, request)
        +historyByCustomer(customerId)
    }
    class ProfessionalCatalogService {
        +findAvailableSlots(professionalId, date, serviceIds)
    }
    class ScheduleBlockRules {
        <<utility>>
        +check(block, start, end) Conflict
        +overlaps(startA, endA, startB, endB) boolean
    }
    class ApiExceptionHandler {
        <<RestControllerAdvice>>
    }
    class AgendamentoRepository {
        <<interface>>
    }
    class ServicoRepository {
        <<interface>>
    }
    class ProfissionalRepository {
        <<interface>>
    }

    AppointmentController --> AppointmentService
    ProfessionalController --> ProfessionalCatalogService
    AppointmentService --> ScheduleBlockRules
    ProfessionalCatalogService --> ScheduleBlockRules
    AppointmentService --> AgendamentoRepository
    AppointmentService --> ServicoRepository
    AppointmentService --> ProfissionalRepository
    ProfessionalCatalogService --> AgendamentoRepository
    ProfessionalCatalogService --> ServicoRepository
    ProfessionalCatalogService --> ProfissionalRepository
```

`ScheduleBlockRules` é usada tanto pela criação do agendamento quanto pelo cálculo de disponibilidade: o que a API oferece ao cliente é exatamente o que ela aceita ao criar.
