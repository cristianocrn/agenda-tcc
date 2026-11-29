# Diagrama de comunicação: frontend, backend e banco de dados

Caminho completo de uma requisição, indicando os arquivos do repositório em cada ponto, e o caminho do erro.

```mermaid
flowchart TB
    subgraph FE["Frontend (frontend/src)"]
        direction TB
        T1["BookingFlow.tsx / AppointmentHistoryList.tsx<br/>(componentes)"]
        T2["hooks/useAvailableSlots.ts<br/>(hook)"]
        T3["service/appointmentsService.ts<br/>service/professionalsService.ts<br/>(contrato e mapeamento)"]
        T4["service/apiClient.ts<br/>(fetch, query, erros)"]
        T1 --> T2 --> T3
        T1 --> T3
        T3 --> T4
    end

    subgraph BE["Backend (backend/src)"]
        direction TB
        B1["AppointmentController<br/>ProfessionalController"]
        B2["AppointmentService<br/>ProfessionalCatalogService<br/>ScheduleBlockRules"]
        B3["Repositories (Spring Data JPA)"]
        B4["ApiExceptionHandler"]
        B1 --> B2 --> B3
        B1 -. "exceção" .-> B4
        B2 -. "ResponseStatusException<br/>ConflictException" .-> B4
    end

    DB[("MySQL<br/>agendamento, servico,<br/>profissional, ...")]

    T4 -- "JSON sobre HTTPS<br/>GET/POST/PATCH" --> B1
    B3 -- "SQL via JPA" --> DB
    B4 -- "{error, message} + status HTTP" --> T4
    T4 -. "ApiError(status, message, body)" .-> T1
```

> Nota: `useAvailableSlots` atende apenas à consulta de horários; o histórico usa `appointmentsService` diretamente. `ConflictException` é um caso suportado pelo tratador; o caminho acadêmico de criação usa `ResponseStatusException`. Os campos de erro variam por tipo de resposta (por exemplo, o conflito traz também `code`).

| Etapa | Entrada | Saída |
|---|---|---|
| Interface | Seleções do usuário | Chamadas aos serviços |
| Serviços do app | Objetos tipados (`CreateAppointmentPayload`) | Requisições JSON; respostas mapeadas para `Appointment` |
| `apiClient` | Caminho, parâmetros e corpo | Resposta tipada ou `ApiError` com o status e a mensagem do servidor |
| Controller | JSON desserializado em DTO | `ResponseEntity` com DTO de resposta |
| Service | DTO | Entidades gravadas ou exceção de regra de negócio |
| Repository | Consultas derivadas | Entidades |
| `ApiExceptionHandler` | Exceção | Corpo JSON padronizado com `error` e `message` |
