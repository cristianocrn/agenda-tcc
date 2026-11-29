# 9. Frontend

Código em [`frontend/`](../frontend/). Cada arquivo é **original**, **adaptado** ou **escrito para esta versão**; a lista completa está em [frontend/README.md](../frontend/README.md). O código não é executável de forma independente: depende de módulos do produto não incluídos (tema, botões de formulário e outros), listados naquele arquivo.

## 9.1 Fluxo do cliente

O fluxo implementado em [`BookingFlow.tsx`](../frontend/src/components/agenda/BookingFlow.tsx) segue a ordem **serviço, profissional, data e horário, confirmação**; o histórico e o cancelamento estão em [`AppointmentHistoryList.tsx`](../frontend/src/components/history/AppointmentHistoryList.tsx).

| Etapa | Componente | Observações |
|---|---|---|
| 1. Serviço | `BookingServiceStep` | Seleção múltipla, busca por nome, total de duração e valor no rodapé |
| 2. Profissional | `BookingProfessionalStep` | Lista só quem realiza todos os serviços; estados vazio e de erro explicam o motivo e oferecem ação |
| 3. Data | `BookingDayStrip` | Faixa de dias rolável; dias sem atendimento ficam desabilitados |
| 4. Horário | `BookingSlotGroups` | Agrupados em manhã, tarde e noite |
| 5. Resumo | `BookingSummaryCard` | Serviços, valores, data, horário e duração |
| 6. Confirmação | `BookingFlow` | Chama `createAppointment`; se o servidor recusar (400 ou 409), exibe a mensagem, volta ao horário e atualiza a lista |
| 7. Histórico | `AppointmentHistoryList` | Mais recentes primeiro, com status e total |
| 8. Cancelamento | `AppointmentHistoryList` | Confirmação em duas etapas; o servidor decide o prazo |

O indicador de progresso (`Steps`) é alimentado por `buildStepStates`, em [`bookingFlowPlan.ts`](../frontend/src/components/agenda/booking/bookingFlowPlan.ts), que também suporta o fluxo "profissional primeiro".

## 9.2 Componentização e reutilização

- Cada etapa é um componente de **apresentação** que recebe dados e callbacks por *props*; o estado fica em `BookingFlow`.
- `BookingStepHeader` e `BookingStickyFooter` são reutilizados em todas as etapas.
- `AppointmentStatusBadge` é reutilizável em qualquer lista de agendamentos.

## 9.3 Hooks

- `useBookingFlowV2`: mantém a trilha de etapas visitadas e a navegação de volta (`enter`, `back`, `clear`), com `useCallback` e `useRef` para não depender de estado desatualizado.
- `useAvailableSlots`: consulta os horários para a seleção atual e descarta respostas antigas com uma marca de cancelamento no `useEffect`, evitando que uma resposta atrasada sobrescreva uma seleção mais recente.

## 9.4 Tipagem TypeScript

O modo estrito está habilitado. Os tipos de domínio (`Service`, `Professional`, `Appointment`) ficam em `types/`; as respostas da API são tipadas nos serviços e **mapeadas** para os tipos do app (por exemplo, ids numéricos viram texto e `startTime` vira `HH:mm`). As funções genéricas de lógica pura usam restrições (`P extends { id: string }`).

## 9.5 Comunicação com a API

`service/apiClient.ts` (versão simplificada) concentra o `fetch`, a montagem da query com arrays repetidos, o cabeçalho de autorização e a conversão de erros HTTP em `ApiError`, que carrega `status`, mensagem e corpo. Os serviços (`appointmentsService`, `professionalsService`, `servicesService`) expõem funções por caso de uso e fazem o mapeamento.

## 9.6 Design system

A pasta `ui/` reúne componentes reutilizáveis (`Button`, `Card`, `Chip`, `Text`), **tokens** de espaçamento, raio, alvo mínimo de toque e altura de controle (`tokens.ts`), cálculo de cores por variante (`variants.ts`), tipografia (`typography.ts`) e estilos de interação (`interaction.ts`). Os componentes obtêm as cores do tema ativo. O sistema de temas do produto não foi incluído.

## 9.7 Navegação

A navegação usa o Expo Router, com rotas por arquivos. `app/(app)/(tabs)/_layout.tsx` ilustra a estrutura de abas do cliente (Home, Agenda, Histórico, Perfil). No produto, a barra de navegação é um componente próprio e as abas variam conforme o perfil do usuário.

## 9.8 Responsividade

- `BookingSlotGroups` ajusta a quantidade de colunas à largura medida do contêiner (3, 4 ou 6).
- `BookingServiceStep` usa de 1 a 4 colunas de acordo com a largura do painel, medida por `onLayout`, e não pela janela, para funcionar em painéis estreitos em telas largas.
- `BookingStickyFooter` respeita a área segura inferior do dispositivo.

Não houve verificação em dispositivos físicos nesta entrega; as telas finais devem ser registradas em [14-telas.md](14-telas.md).

## 9.9 Acessibilidade

Evidências no código selecionado:

- botões e itens com `accessibilityRole` e `accessibilityLabel` descritivos (por exemplo, "Horário 09:30, indisponível" e "Dia 12, Março 2026");
- estados expostos por `accessibilityState` (`selected`, `disabled`, `checked`);
- alvo mínimo de toque de 44 (`TOUCH_TARGET`);
- cabeçalho de etapa com papel `header`;
- mensagens de erro com `accessibilityRole="alert"` e carregamento com `accessibilityLiveRegion="polite"`;
- no componente `BookingSlotGroups`, o horário indisponível permanece tocável para que quem o utiliza possa explicar o motivo; em `BookingFlow` (acadêmico) a API devolve só horários livres, e o toque em horário indisponível é ignorado.

Não foi feita auditoria formal de acessibilidade com leitores de tela.

Anterior: [8. Backend](08-backend.md) · Próximo: [10. Fluxo de agendamento](10-fluxo-agendamento.md).
