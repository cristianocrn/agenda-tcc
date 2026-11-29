# Frontend — seleção de código

Seleção de arquivos do aplicativo do cliente (TypeScript, React Native 0.81, Expo 54, Expo Router), mantendo a estrutura de `src/`. O conteúdo é de **fins acadêmicos** e **não é executável de forma independente**: não há `package.json`, configuração do Expo, tema nem as dependências listadas em [Dependências referenciadas e não incluídas](#dependências-referenciadas-e-não-incluídas).

Explicação detalhada em [../documentacao/09-frontend.md](../documentacao/09-frontend.md).

## Classificação dos arquivos

- **ORIGINAL**: copiado sem alteração do projeto comercial.
- **ADAPTADO**: derivado de um arquivo do projeto comercial, com alterações registradas no cabeçalho. **Não é equivalente** ao original.
- **ESCRITO**: escrito para a versão acadêmica, com base no comportamento observado no produto.

Em `src/`:

| Arquivo | Tipo | Observação |
|---|---|---|
| `components/agenda/BookingFlow.tsx` | ESCRITO | Orquestra o fluxo completo; **não** é o `BookingModal` do produto (1.700+ linhas) |
| `components/history/AppointmentHistoryList.tsx` | ESCRITO | Histórico e cancelamento; **não** é a tela de histórico do produto |
| `hooks/useAvailableSlots.ts` | ESCRITO | Hook de consulta de horários |
| `components/agenda/booking/BookingServiceStep.tsx` | ADAPTADO | Troca `AuthImage` por `Image` |
| `components/agenda/booking/BookingProfessionalStep.tsx` | ADAPTADO | Troca `AuthImage` por `Image`; tipo e função auxiliar locais |
| `components/agenda/booking/BookingSummaryCard.tsx` | ADAPTADO | Só o caminho de importação do tipo `Service` |
| `components/agenda/booking/BookingDayStrip.tsx` | ORIGINAL | |
| `components/agenda/booking/BookingSlotGroups.tsx` | ORIGINAL | |
| `components/agenda/booking/BookingStepHeader.tsx` | ORIGINAL | |
| `components/agenda/booking/BookingStickyFooter.tsx` | ORIGINAL | |
| `components/agenda/booking/bookingFlowPlan.ts` | ORIGINAL | Lógica pura do fluxo |
| `components/agenda/booking/compatibleProfessionals.ts` | ORIGINAL | Lógica pura de compatibilidade |
| `components/agenda/booking/bookingTotals.ts` | ORIGINAL | |
| `components/agenda/booking/useBookingFlowV2.ts` | ORIGINAL | Hook de navegação por etapas |
| `components/AppointmentStatusBadge.tsx` | ADAPTADO | Só estados do fluxo básico; cores mapeadas localmente |
| `service/apiClient.ts` | ADAPTADO | Versão simplificada (o original tem 1.100+ linhas) |
| `service/appointmentsService.ts` | ADAPTADO | Criar, listar histórico e cancelar |
| `service/professionalsService.ts` | ADAPTADO | Horários, profissionais da unidade e serviços do profissional |
| `service/servicesService.ts` | ADAPTADO | Lista de serviços |
| `service/agendaService.ts` | ADAPTADO | Apenas o tipo `SlotOption` |
| `types/appointment.ts` | ADAPTADO | Tipos de agendamento do fluxo básico |
| `types/service.ts`, `types/professional.ts` | ORIGINAL | |
| `ui/Button.tsx`, `Card.tsx`, `Chip.tsx`, `Text.tsx`, `tokens.ts`, `variants.ts`, `typography.ts`, `interaction.ts` | ORIGINAL | Design system |
| `app/(app)/(tabs)/_layout.tsx` | ADAPTADO | Estrutura de abas sem perfis e sem barra própria |

Em `scripts/tests/`: `booking-logic.test.cjs` — ADAPTADO de dois testes do produto (ver cabeçalho).

**Total:** 33 arquivos — 32 de código-fonte (18 originais, 11 adaptados e 3 escritos) e 1 teste adaptado.

> **Comentários internos.** Os arquivos ORIGINAIS são cópias literais e podem citar identificadores internos de desenvolvimento do produto (por exemplo "F6", "N2", "V2" ou "prévia atual"), que não têm significado para esta documentação.

## Dependências referenciadas e não incluídas

| Módulo | Usado por | Papel |
|---|---|---|
| `@/theme/ThemeContext` (`useTheme`) | Quase todos os componentes | Cores do tema ativo (sistema de temas do produto) |
| `@/theme/colors` (`AppColors`), `@/theme/colorUtils` (`withAlpha`) | `ui/`, `BookingStickyFooter` | Tipos e utilitários de cor |
| `@/ui` (índice), `ui/Steps`, `ui/TextField`, `ui/fonts` | Etapas do fluxo, `Text` | Indicador de progresso, campo de texto, fontes |
| `@/components/states` (`EmptyState`, `LoadingState`) | Etapas de serviço e profissional | Estados vazios e de carregamento |
| Telas `index`, `agenda`, `historico`, `profile` | `_layout.tsx` das abas | Telas do produto (grandes e acopladas a módulos comerciais) |
| Pacotes npm | Todos | `react`, `react-native`, `expo`, `expo-router`, `expo-linear-gradient`, `@expo/vector-icons`, `react-native-safe-area-context` |

## Como a lógica pura é testada

O teste em `scripts/tests/booking-logic.test.cjs` carrega `bookingFlowPlan.ts` e `compatibleProfessionals.ts` com o `sucrase`. Este repositório não instala dependências; para executar, aponte `NODE_PATH` para uma pasta `node_modules` que contenha o `sucrase` e rode `node --test scripts/tests/booking-logic.test.cjs` dentro de `frontend/`.

## Omitido propositalmente

Administração, planos, pagamentos, comunicação, identidade e temas por estabelecimento, sessão e autenticação. Ver [../documentacao/15-diferenciais-tecnicos.md](../documentacao/15-diferenciais-tecnicos.md).
