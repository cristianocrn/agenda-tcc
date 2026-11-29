# 5. Arquitetura

## 5.1 Visão geral

O sistema segue uma arquitetura **cliente-servidor** em três camadas físicas: aplicação do usuário (React Native/Expo), API REST (Spring Boot) e banco de dados relacional (MySQL). A comunicação é feita por HTTPS com mensagens JSON. O diagrama está em [diagramas/01-arquitetura.md](diagramas/01-arquitetura.md) e o caminho completo de uma requisição em [diagramas/07-comunicacao-frontend-backend-banco.md](diagramas/07-comunicacao-frontend-backend-banco.md).

## 5.2 Backend em camadas

O backend organiza o código nos pacotes `br.com.cristiano.api.*`:

| Pacote | Responsabilidade | Exemplos neste repositório |
|---|---|---|
| `application` | Entrada (controllers REST), orquestração e regras de negócio (services), DTOs | `AppointmentController`, `AppointmentService`, `ProfessionalCatalogService` |
| `domain` | Modelo: entidades JPA, enums e exceções de domínio | `Agendamento`, `Profissional`, `StatusAgendamento`, `ConflictException` |
| `infra` | Acesso a dados: interfaces Spring Data JPA | `AgendamentoRepository`, `ServicoRepository` |

Princípios aplicados:

- **Controllers finos**: apenas recebem DTOs, delegam ao service e escolhem o status HTTP.
- **Regras no service**: as validações do agendamento ficam em um único lugar e geram `ResponseStatusException` com mensagens claras.
- **Regra compartilhada**: `ScheduleBlockRules` é uma classe utilitária pura, usada pela criação e pela disponibilidade, o que reduz a divergência entre o que é oferecido e o que é aceito (RNF01, atendido parcialmente).
- **Tratamento centralizado de erros**: `ApiExceptionHandler` (`@RestControllerAdvice`) traduz exceções em respostas padronizadas.
- **Tempo injetado**: serviços recebem um `Clock`, o que torna testáveis as regras que dependem da data atual.

## 5.3 Frontend

O aplicativo usa Expo Router (rotas por arquivos). O código selecionado mostra a separação:

| Camada | Exemplos | Papel |
|---|---|---|
| Rotas | `app/(app)/(tabs)/_layout.tsx` | Navegação por abas |
| Componentes de fluxo | `BookingFlow.tsx`, `AppointmentHistoryList.tsx` | Estado da tela e composição das etapas |
| Componentes de etapa | `BookingServiceStep`, `BookingProfessionalStep`, `BookingDayStrip`, `BookingSlotGroups`, `BookingSummaryCard` | Apresentação de cada etapa |
| Lógica pura | `bookingFlowPlan.ts`, `compatibleProfessionals.ts`, `bookingTotals.ts` | Regras sem React e sem rede, testáveis isoladamente |
| Hooks | `useBookingFlowV2`, `useAvailableSlots` | Estado reutilizável |
| Serviços | `appointmentsService`, `professionalsService`, `apiClient` | Contrato com a API e mapeamento |
| Design system | `ui/` (`Button`, `Card`, `Chip`, `Text`, tokens) | Componentes e medidas reutilizáveis |

## 5.4 Decisões de projeto relevantes

1. **Servidor como fonte única das regras de disponibilidade.** O aplicativo não calcula horários livres; ele consulta `GET /api/professionals/{id}/available-slots`. Isso reduz a divergência entre o que a tela mostra e o que o servidor aceita; como outro cliente pode reservar o horário depois da consulta, o servidor sempre revalida na criação.
2. **Lógica de fluxo desacoplada da interface.** A ordem das etapas e a revalidação das seleções dependentes (por exemplo, trocar o serviço invalida o profissional incompatível) estão em funções puras, cobertas por testes.
3. **Preço e duração gravados no item do agendamento.** Alterações futuras no cadastro do serviço não alteram o histórico.
4. **Estados do agendamento como máquina de estados explícita**, com transições permitidas definidas em uma tabela única.

## 5.5 O que a arquitetura comercial acrescenta

O produto comercial adiciona isolamento entre estabelecimentos, autenticação e autorização, módulos de pagamento e de comunicação e administração da plataforma. Esses recursos são descritos de forma conceitual em [15-diferenciais-tecnicos.md](15-diferenciais-tecnicos.md).

Anterior: [4. Requisitos não funcionais](04-requisitos-nao-funcionais.md) · Próximo: [6. Tecnologias](06-tecnologias.md).
