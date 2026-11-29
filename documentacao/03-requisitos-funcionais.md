# 3. Requisitos funcionais

Cada requisito indica se há código correspondente **neste repositório** ("incluído") ou apenas no produto comercial ("produto"). A coluna de verificação indica a fonte da afirmação.

## 3.1 Agendamento pelo cliente

| Id | Requisito | Situação | Evidência |
|---|---|---|---|
| RF01 | O cliente escolhe um ou mais serviços ativos. | Incluído | `BookingServiceStep.tsx`, `BookingFlow.tsx` |
| RF02 | O sistema lista apenas profissionais que realizam **todos** os serviços escolhidos. | Incluído | `compatibleProfessionals.ts`; teste `booking-logic.test.cjs` |
| RF03 | O sistema calcula e oferece apenas horários que comportam a duração total, respeitam jornada, dias de trabalho, bloqueios e agendamentos existentes. | Incluído | `ProfessionalCatalogService.findAvailableSlots`, `ScheduleBlockRules` |
| RF04 | O cliente escolhe data e horário e confere um resumo (serviços, valor, duração, data, hora). | Incluído | `BookingDayStrip.tsx`, `BookingSlotGroups.tsx`, `BookingSummaryCard.tsx` |
| RF05 | O servidor valida e cria o agendamento, calculando horário final e valor total. | Incluído | `AppointmentService.create`; testes em `AppointmentServiceTest` |
| RF06 | O servidor recusa horário sobreposto a outro agendamento não cancelado. | Incluído | `AppointmentService.validateConflicts`; teste de conflito |
| RF07 | O cliente consulta o histórico de agendamentos, do mais recente ao mais antigo. | Incluído | `AppointmentHistoryList.tsx`, `AppointmentService.historyByCustomer` |
| RF08 | O cliente cancela um agendamento dentro do prazo; fora dele, o servidor recusa. | Incluído | `AppointmentService.cancel`; testes de cancelamento |
| RF09 | O item de serviço guarda preço e duração vigentes na data da contratação. | Incluído | `AgendamentoServico`, `createAppointmentServiceItems` |

> **Leitura da coluna "Situação".** "Incluído" significa que há código correspondente neste repositório (componente, lógica ou operação de API). **Não há um fluxo integrado executado de ponta a ponta** nesta entrega: o aplicativo e o backend acadêmicos não são executáveis em conjunto, e os endpoints de catálogo usados pelo aplicativo não fazem parte do backend incluído (ver [backend/README.md](../backend/README.md)).

## 3.2 Operação do estabelecimento

| Id | Requisito | Situação |
|---|---|---|
| RF10 | A equipe atualiza o status do atendimento (confirmado, concluído, não compareceu, cancelado), respeitando as transições permitidas. | Incluído (regra de transição); permissões por perfil no produto |
| RF11 | O administrador define jornada, intervalo entre horários e dias de trabalho do profissional. | Produto (modelo de dados incluído) |
| RF12 | O administrador bloqueia dia inteiro, horário isolado ou intervalo da agenda de um profissional. | Produto (regra de bloqueio e entidade incluídas) |
| RF13 | O administrador cadastra serviços, profissionais e unidades. | Produto |

## 3.3 Funcionalidades do produto não incluídas

Existem no produto comercial, e são tratadas apenas conceitualmente em [15-diferenciais-tecnicos.md](15-diferenciais-tecnicos.md): múltiplos estabelecimentos isolados, planos e assinaturas, pagamentos digitais, confirmação e comunicação automatizadas com clientes, notificações e administração da plataforma.

Anterior: [2. Objetivos](02-objetivos.md) · Próximo: [4. Requisitos não funcionais](04-requisitos-nao-funcionais.md).
