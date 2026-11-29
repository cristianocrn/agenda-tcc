# 8. Backend

Código em [`backend/`](../backend/). Cada arquivo é **original** (copiado sem alterações), **adaptado** (simplificado a partir do projeto comercial) ou **escrito para esta versão**; a lista completa e as simplificações de cada arquivo estão em [backend/README.md](../backend/README.md).

## 8.1 Organização

```
br.com.cristiano.api
├── application
│   ├── appointment   AppointmentController, AppointmentService, ScheduleBlockRules, dto/
│   ├── catalog       ProfessionalController, ProfessionalCatalogService
│   └── common        ApiExceptionHandler
├── domain
│   ├── entity        Agendamento, AgendamentoServico, Cliente, Unidade, Profissional, Servico, BloqueioAgendaProfissional
│   ├── enums         StatusAgendamento, TipoBloqueioAgenda
│   └── exception     ConflictException
└── infra
    └── repository    AgendamentoRepository, ServicoRepository, ProfissionalRepository
```

## 8.2 API REST incluída

| Método e caminho | Controller | Função | Respostas |
|---|---|---|---|
| `POST /api/appointments` | `AppointmentController` | Cria um agendamento | `201`; `400` regra violada; `404` recurso inexistente; `409` conflito |
| `GET /api/appointments/{id}` | idem | Consulta um agendamento | `200`; `404` |
| `GET /api/appointments/history?customerId=` | idem | Histórico do cliente, do mais recente ao mais antigo | `200` |
| `PATCH /api/appointments/{id}/cancel` | idem | Cancela dentro do prazo | `200`; `404`; `409` fora do prazo |
| `PATCH /api/appointments/{id}/status` | idem | Atualiza o status respeitando as transições (não aplica o prazo de cancelamento) | `200`; `400`; `404` |
| `GET /api/professionals/{id}/available-slots?date=&serviceIds=` | `ProfessionalController` | Horários livres do profissional | `200`; `400`; `404` |

O produto comercial possui outros endpoints usados pelo aplicativo no fluxo de reserva (listar serviços, profissionais por unidade e serviços de um profissional), que não foram incluídos; o contrato esperado pelo frontend está descrito em [backend/README.md](../backend/README.md).

## 8.3 Entidades e repositórios

As entidades JPA mapeiam o modelo de [07-modelagem-banco.md](07-modelagem-banco.md). Pontos de destaque:

- `Agendamento` guarda `horaInicio` e `horaFim`, `status`, `valorTotal` e os itens (`AgendamentoServico`) em cascata, com remoção de órfãos.
- Os repositórios são interfaces Spring Data com **consultas derivadas** do nome do método, por exemplo `findByProfissionalIdAndDataAgendamentoAndStatusNot(...)`, usada na disponibilidade.
- As relações usam carregamento tardio (`FetchType.LAZY`).

## 8.4 DTOs

`AppointmentRequestDTO`, `AppointmentResponseDTO` e `UpdateAppointmentStatusRequest` isolam o contrato HTTP do modelo de domínio. O DTO de resposta devolve valores já formatados para o cliente (data em `YYYY-MM-DD`, horários `HH:mm`) e a lista de serviços contratados.

## 8.5 Regras de negócio no service

`AppointmentService.create` executa, nesta ordem (ver [fluxograma](diagramas/06-fluxograma-agendamento.md)):

1. validação do pedido (campos obrigatórios e serviços não repetidos);
2. carga de cliente, unidade, profissional ativo e serviços ativos;
3. profissional atende na unidade e realiza todos os serviços;
4. profissional trabalha no dia da semana;
5. cálculo do horário final: `início + soma das durações` (sem tratamento de atendimentos que cruzam a meia-noite; ver [13](13-consideracoes-finais.md));
6. horário dentro da jornada do profissional;
7. conflito com bloqueios de agenda;
8. sobreposição com outros agendamentos não cancelados;
9. gravação do agendamento com status `AGENDADO`, valor total e itens com preço e duração da contratação.

Trecho do cálculo e da verificação de sobreposição (versão acadêmica):

```java
private LocalTime calculateEndTime(LocalTime startTime, List<Servico> servicos) {
    return startTime.plusMinutes(sumDuration(servicos));
}

// ScheduleBlockRules: intervalos [início, fim) — encostar não é sobrepor
public static boolean overlaps(LocalTime startA, LocalTime endA, LocalTime startB, LocalTime endB) {
    return startA.isBefore(endB) && endA.isAfter(startB);
}
```

### Máquina de estados

```java
private static final Map<StatusAgendamento, Set<StatusAgendamento>> ALLOWED_TRANSITIONS = Map.of(
    StatusAgendamento.AGENDADO,   Set.of(CONFIRMADO, CONCLUIDO, NAO_COMPARECEU, CANCELADO),
    StatusAgendamento.CONFIRMADO, Set.of(CONCLUIDO, NAO_COMPARECEU, CANCELADO));
```

Estados finais (`CANCELADO`, `CONCLUIDO`, `NAO_COMPARECEU`) não admitem novas transições; tentativas resultam em `400 Transicao de status invalida`. Repetir o estado atual é aceito sem efeito. A sobreposição de horário na criação resulta em `400` (o `409` é reservado à contenção e ao prazo de cancelamento).

### Cancelamento e prazo

O cancelamento é recusado com `409` quando o instante atual é posterior ao limite (início do atendimento menos o prazo mínimo); no limite exato, é permitido. A operação não verifica o estado anterior do agendamento. Na versão acadêmica o prazo é a constante `CHANGE_LIMIT_MINUTES` (120 minutos, valor **ilustrativo**); no produto ele é configurável por estabelecimento e a regra se aplica ao perfil de cliente.

## 8.6 Disponibilidade de horários

`ProfessionalCatalogService.findAvailableSlots` produz os horários oferecidos ao cliente:

1. calcula a duração total dos serviços (sem serviços, usa o intervalo do profissional);
2. descarta datas passadas, profissional sem jornada válida ou sem trabalho naquele dia e dias inteiramente bloqueados;
3. percorre a jornada em passos do **intervalo de agendamento** do profissional;
4. mantém um horário somente se o atendimento inteiro, `[início, início + duração)`, não passa do fim da jornada, não conflita com bloqueios (`ScheduleBlockRules`) e não se sobrepõe a agendamentos não cancelados;
5. descarta horários que já passaram;
6. um limite de segurança de iterações evita laços excessivos por configuração inválida.

`ScheduleBlockRules` define três tipos de bloqueio:

| Tipo | Efeito |
|---|---|
| `DIA` | O dia inteiro está bloqueado |
| `SLOT` | Bloqueia um instante: conflita se o atendimento o cobre (`início <= instante < fim`); terminar exatamente no instante, ou começar depois dele, não conflita |
| `INTERVALO` | Conflita quando há sobreposição com `[início, fim)` |

Um bloqueio mal formado (sem horários) não bloqueia nada e nunca lança exceção.

## 8.7 Tratamento de exceções

`ApiExceptionHandler` converte exceções em resposta JSON padronizada (`error` e `message`):

| Origem | Status |
|---|---|
| `ResponseStatusException` (regras de negócio) | O status definido na exceção, com a mensagem da regra |
| `ConflictException` | `409`, com o código e detalhes |
| Falhas de leitura do corpo, parâmetro ausente ou de tipo inválido | `400` |
| Método ou tipo de mídia não suportado | `405` e `415`, com os cabeçalhos `Allow` e `Accept` |
| Contenção de bloqueio no banco (timeout ou deadlock) | `409` com "Agenda ocupada no momento, tente novamente." |
| Qualquer outra exceção | `500` com mensagem genérica; detalhes apenas no log |

## 8.8 Concorrência

O tratamento de reservas simultâneas é descrito de forma conceitual em [15-diferenciais-tecnicos.md](15-diferenciais-tecnicos.md#153-controle-de-concorrência). O código correspondente não foi incluído neste repositório.

## 8.9 Testes

Ver [12-testes.md](12-testes.md).

Anterior: [7. Modelagem do banco de dados](07-modelagem-banco.md) · Próximo: [9. Frontend](09-frontend.md).
