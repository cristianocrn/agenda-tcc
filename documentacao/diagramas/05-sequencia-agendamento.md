# Diagrama de sequência: agendamento

Sequência do fluxo do cliente, da consulta de horários à confirmação. Os nomes correspondem aos arquivos incluídos em [`frontend/`](../../frontend/) e [`backend/`](../../backend/). O diagrama descreve a versão acadêmica; o produto comercial inclui etapas adicionais (serialização por profissional, janela de agendamento, pagamentos, notificações), descritas em [15-diferenciais-tecnicos.md](../15-diferenciais-tecnicos.md).

```mermaid
sequenceDiagram
    autonumber
    actor C as Cliente
    participant App as BookingFlow (app)
    participant Svc as Camada de serviços (app)
    participant ProfCtl as ProfessionalController
    participant CatSvc as ProfessionalCatalogService
    participant ApptCtl as AppointmentController
    participant ApptSvc as AppointmentService
    participant Repo as Repositories
    participant Banco as MySQL

    C->>App: Escolhe serviços
    App->>Svc: fetchUnitProfessionals e fetchProfessionalServices (endpoints de catálogo do produto, fora da seleção)
    Svc-->>App: Profissionais e serviços de cada um
    App->>App: resolveCompatibleProfessionals mantém quem realiza todos os serviços
    C->>App: Escolhe profissional e data
    App->>Svc: fetchProfessionalAvailableSlots(profissional, data, serviços)
    Svc->>ProfCtl: GET /api/professionals/{id}/available-slots
    ProfCtl->>CatSvc: findAvailableSlots
    CatSvc->>Repo: dia de trabalho, bloqueios e agendamentos não cancelados
    Repo->>Banco: consultas
    Banco-->>Repo: dados
    CatSvc-->>ProfCtl: horários livres
    ProfCtl-->>App: lista de horários
    C->>App: Escolhe horário e confirma
    App->>Svc: createAppointment
    Svc->>ApptCtl: POST /api/appointments
    ApptCtl->>ApptSvc: create(request)
    ApptSvc->>Repo: carrega cliente, unidade, profissional e serviços
    ApptSvc->>ApptSvc: valida unidade, serviços, dia, jornada, bloqueios e conflito
    alt Horário válido
        ApptSvc->>Repo: save(agendamento com itens)
        Repo->>Banco: INSERT
        ApptSvc-->>ApptCtl: AppointmentResponseDTO
        ApptCtl-->>App: 201 Created
        App-->>C: Reserva criada (status AGENDADO)
    else Regra violada ou horário ocupado
        ApptSvc-->>ApptCtl: ResponseStatusException (400 ou 404)
        ApptCtl-->>App: erro padronizado (ApiExceptionHandler)
        App-->>C: Mensagem de erro (em 400 ou 409, o app limpa o horário e atualiza a lista)
    end
```
