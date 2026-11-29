# 10. Fluxo de agendamento

Este documento descreve o fluxo completo do ponto de vista do cliente, relacionando a interface, a API e as regras. Os diagramas correspondentes estão em [05](diagramas/05-sequencia-agendamento.md) (sequência) e [06](diagramas/06-fluxograma-agendamento.md) (fluxograma).

## 10.1 Passo a passo

1. **Escolha dos serviços.** O app lista os serviços ativos. Ao escolher, mostra a duração e o valor totais.
2. **Escolha do profissional.** O app consulta, para cada profissional da unidade, os serviços que ele realiza e lista somente quem realiza **todos** os serviços escolhidos. Se ninguém atende a combinação, a tela explica o motivo e oferece voltar e alterar os serviços; se a verificação falhar por erro de rede, a tela afirma que não foi possível verificar, **sem** dizer que a combinação é indisponível.
3. **Escolha da data.** O cliente seleciona um dia; dias em que o profissional não trabalha ficam desabilitados.
4. **Escolha do horário.** O app consulta `GET /api/professionals/{id}/available-slots` informando a data e os serviços (a duração total define quais horários cabem) e exibe os horários em manhã, tarde e noite.
5. **Resumo.** Serviços, valor, data, horário e duração.
6. **Confirmação.** O app envia `POST /api/appointments`. O servidor revalida todas as regras (ver fluxograma) e cria o agendamento.
7. **Resultado.** Em caso de sucesso, o agendamento aparece no histórico com status "Agendado". Em caso de recusa, o app mostra a mensagem do servidor, limpa o horário escolhido e atualiza a lista de horários.

## 10.2 Por que o servidor revalida

Entre a consulta dos horários e a confirmação, outro cliente pode reservar o mesmo horário, ou a agenda pode ser alterada. Por isso o servidor **nunca confia** na lista exibida: ele refaz todas as validações no momento da criação. O aplicativo trata a recusa como parte normal do fluxo.

## 10.3 Revalidação das seleções no app

A lógica em `bookingFlowPlan.ts` mantém as escolhas consistentes quando o cliente volta e altera algo:

- trocar os serviços descarta o profissional que não realiza todos eles;
- trocar o profissional (no fluxo "profissional primeiro") mantém só os serviços que ele realiza;
- data e horário só são limpos quando serviços ou profissional realmente mudam; voltar sem alterar preserva o horário.

Esses comportamentos estão cobertos pelos testes em `frontend/scripts/tests/booking-logic.test.cjs`.

## 10.4 Consulta e cancelamento

O histórico lista os agendamentos do cliente do mais recente ao mais antigo. Somente agendamentos "Agendado" ou "Confirmado" mostram o botão de cancelar, que exige uma segunda confirmação. O servidor recusa o cancelamento fora do prazo com `409` e uma mensagem, exibida ao cliente. O prazo vale para o cancelamento feito pelo cliente; a atualização manual de status pela equipe segue outra operação (ver [8.5](08-backend.md)). Agendamentos cancelados continuam no histórico e deixam de ocupar o horário nas consultas de disponibilidade e de conflito.

## 10.5 Ciclo de vida do agendamento

| Status | Significado | Transições permitidas |
|---|---|---|
| `AGENDADO` | Reserva criada | `CONFIRMADO`, `CONCLUIDO`, `NAO_COMPARECEU`, `CANCELADO` |
| `CONFIRMADO` | Presença confirmada | `CONCLUIDO`, `NAO_COMPARECEU`, `CANCELADO` |
| `CONCLUIDO` | Atendimento realizado | Nenhuma |
| `NAO_COMPARECEU` | Cliente faltou | Nenhuma |
| `CANCELADO` | Cancelado | Nenhuma |

O produto comercial possui estados adicionais (por exemplo, aguardando sinal, confirmação pendente e aguardando recebimento), ligados a módulos não incluídos aqui.

Anterior: [9. Frontend](09-frontend.md) · Próximo: [11. Segurança](11-seguranca.md).
