<div align="center">

**UNICESUMAR — Universidade Cesumar**<br>
Bacharelado em Engenharia de Software

# Sistema de Agendamento de Serviços

*Plataforma SaaS para gerenciamento de estabelecimentos e agendamento de serviços*

**Trabalho de Conclusão de Curso II (TCC II)**<br>
Cristiano Rocha Nascimento

![Java 17](https://img.shields.io/badge/Java-17-ED8B00?logo=openjdk&logoColor=white)
![Spring Boot 3.1.1](https://img.shields.io/badge/Spring%20Boot-3.1.1-6DB33F?logo=springboot&logoColor=white)
![React Native 0.81](https://img.shields.io/badge/React%20Native-0.81-61DAFB?logo=react&logoColor=black)
![Expo 54](https://img.shields.io/badge/Expo-54-000020?logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?logo=mysql&logoColor=white)

Maringá — PR · 2026

</div>

> **Aviso de propriedade intelectual.** Este repositório contém uma seleção de códigos-fonte originais e adaptados, diagramas e documentação técnica, disponibilizados para fins acadêmicos. A implementação integral do produto comercial não faz parte deste repositório.

---

## Sumário

[Descrição](#descrição-do-sistema) · [Objetivos](#objetivos) · [Tecnologias](#tecnologias) · [Arquitetura](#arquitetura) · [Funcionalidades](#principais-funcionalidades) · [Documentação](#documentação) · [Diagramas](#diagramas) · [Exemplos de código](#exemplos-de-código) · [Telas](#galeria-de-telas) · [Testes](#testes) · [Limitações](#limitações-da-versão-acadêmica) · [Autoria](#autoria)

## Descrição do sistema

Sistema de agendamento de serviços por horário marcado, desenvolvido como produto real e composto por uma **API REST** (Java, Spring Boot e MySQL) e um **aplicativo** (TypeScript, React Native e Expo, para Android e web). Este repositório reúne uma **seleção** do código e da documentação que demonstra a engenharia do núcleo do sistema: o **fluxo de agendamento do cliente**, as **regras de disponibilidade e validação** e o **modelo de dados**.

**Problema.** Estabelecimentos que atendem por horário marcado enfrentam reservas duplicadas, oferta de horários inexistentes e controle manual da agenda. Agendar corretamente exige combinar regras: soma das durações dos serviços, serviços que cada profissional realiza, jornada, dias de trabalho, bloqueios e sobreposição com outros atendimentos. Este trabalho mostra como essas regras foram implementadas, com regras de bloqueio e de sobreposição compartilhadas entre o que a API **oferece** e o que ela **aceita**. Mais em [documentacao/01-visao-geral.md](documentacao/01-visao-geral.md).

**Público-alvo.** Clientes finais (agendam, consultam e cancelam), profissionais e recepção (acompanham a agenda) e administradores de estabelecimentos (configuram serviços, profissionais e horários).

O repositório é **demonstrativo e documental**: os códigos são exemplos selecionados e **não são executáveis de forma independente** (ver [limitações](#limitações-da-versão-acadêmica)).

## Objetivos

**Geral.** Demonstrar o desenvolvimento de um sistema real de agendamento, evidenciando a aplicação de conceitos de engenharia de software no backend, no frontend e na modelagem de dados.

**Específicos.**

1. Arquitetura em camadas no backend e organização modular no frontend.
2. Modelo relacional do núcleo de agendamento.
3. Regras de negócio e de disponibilidade de horários.
4. Abordagem para evitar reservas conflitantes sob acesso concorrente.
5. Comunicação tipada entre aplicação, API e banco de dados, com tratamento padronizado de erros.
6. Experiência do cliente, com atenção à acessibilidade e à responsividade.
7. Testes automatizados e transparência sobre o que foi e o que não foi executado.

Detalhes em [documentacao/02-objetivos.md](documentacao/02-objetivos.md).

## Tecnologias

| Camada | Tecnologias |
|---|---|
| Backend | Java 17, Spring Boot 3.1.1, Spring Data JPA, MySQL, springdoc-openapi, JUnit 5, Mockito |
| Frontend | TypeScript (modo estrito), React 19, React Native 0.81, Expo 54, Expo Router |
| Testes | JUnit 5 e Mockito; `node:test` |

Versões lidas dos arquivos de configuração do projeto original. Ver [documentacao/06-tecnologias.md](documentacao/06-tecnologias.md).

## Arquitetura

```mermaid
flowchart LR
    A["Aplicativo<br/>React Native + Expo"] -- "HTTPS / JSON" --> B["API REST<br/>Controllers → Services → Repositories"]
    B -- "JPA" --> C[("MySQL")]
```

O backend segue as camadas `application` (controllers, services, DTOs), `domain` (entidades, enums, exceções) e `infra` (repositories). O frontend separa rotas, componentes de fluxo e de etapa, lógica pura, hooks, serviços e design system. Ver [documentacao/05-arquitetura.md](documentacao/05-arquitetura.md).

## Principais funcionalidades

Com código de exemplo neste repositório:

- escolha de serviços e de profissional compatível com **todos** os serviços;
- consulta de horários disponíveis (duração total, jornada, dias de trabalho, bloqueios e agendamentos existentes);
- confirmação do agendamento, com validação completa no servidor;
- histórico de agendamentos e cancelamento dentro do prazo;
- atualização de status com transições controladas.

Existem no produto comercial e **não** estão neste repositório: isolamento entre estabelecimentos, planos, pagamentos digitais, comunicação automatizada e administração da plataforma. Ver [requisitos funcionais](documentacao/03-requisitos-funcionais.md) e [diferenciais técnicos](documentacao/15-diferenciais-tecnicos.md).

**Fluxo do cliente:** serviço → profissional → data e horário → resumo → confirmação → histórico → cancelamento. O servidor revalida tudo na confirmação, porque o horário pode ser ocupado por outro cliente entre a consulta e a confirmação ([detalhes](documentacao/10-fluxo-agendamento.md)).

## Documentação

| # | Documento | # | Documento |
|---|---|---|---|
| 1 | [Visão geral](documentacao/01-visao-geral.md) | 9 | [Frontend](documentacao/09-frontend.md) |
| 2 | [Objetivos](documentacao/02-objetivos.md) | 10 | [Fluxo de agendamento](documentacao/10-fluxo-agendamento.md) |
| 3 | [Requisitos funcionais](documentacao/03-requisitos-funcionais.md) | 11 | [Segurança](documentacao/11-seguranca.md) |
| 4 | [Requisitos não funcionais](documentacao/04-requisitos-nao-funcionais.md) | 12 | [Testes](documentacao/12-testes.md) |
| 5 | [Arquitetura](documentacao/05-arquitetura.md) | 13 | [Considerações finais](documentacao/13-consideracoes-finais.md) |
| 6 | [Tecnologias](documentacao/06-tecnologias.md) | 14 | [Galeria de telas](documentacao/14-telas.md) |
| 7 | [Modelagem do banco de dados](documentacao/07-modelagem-banco.md) | 15 | [Diferenciais técnicos](documentacao/15-diferenciais-tecnicos.md) |
| 8 | [Backend](documentacao/08-backend.md) | | |

Cada pasta de código tem um README com a lista dos arquivos e sua classificação (**original**, **adaptado** ou **escrito para esta versão**): [backend](backend/README.md) e [frontend](frontend/README.md).

## Diagramas

Todos em Mermaid, visualizáveis diretamente no GitHub.

| Diagrama | Arquivo |
|---|---|
| Arquitetura | [01-arquitetura](documentacao/diagramas/01-arquitetura.md) |
| Casos de uso | [02-casos-de-uso](documentacao/diagramas/02-casos-de-uso.md) |
| Classes simplificado | [03-classes](documentacao/diagramas/03-classes.md) |
| Entidade-relacionamento | [04-entidade-relacionamento](documentacao/diagramas/04-entidade-relacionamento.md) |
| Sequência do agendamento | [05-sequencia-agendamento](documentacao/diagramas/05-sequencia-agendamento.md) |
| Fluxograma do agendamento | [06-fluxograma-agendamento](documentacao/diagramas/06-fluxograma-agendamento.md) |
| Comunicação frontend, backend e banco | [07-comunicacao-frontend-backend-banco](documentacao/diagramas/07-comunicacao-frontend-backend-banco.md) |

## Exemplos de código

| O que demonstra | Arquivo |
|---|---|
| Regra de bloqueios e sobreposição, compartilhada entre criação e disponibilidade | [`ScheduleBlockRules.java`](backend/src/main/java/br/com/cristiano/api/application/appointment/ScheduleBlockRules.java) |
| Validações e máquina de estados do agendamento | [`AppointmentService.java`](backend/src/main/java/br/com/cristiano/api/application/appointment/AppointmentService.java) |
| Algoritmo de disponibilidade de horários | [`ProfessionalCatalogService.java`](backend/src/main/java/br/com/cristiano/api/application/catalog/ProfessionalCatalogService.java) |
| Tratamento centralizado de erros | [`ApiExceptionHandler.java`](backend/src/main/java/br/com/cristiano/api/application/common/ApiExceptionHandler.java) |
| Orquestração do fluxo de reserva no aplicativo | [`BookingFlow.tsx`](frontend/src/components/agenda/BookingFlow.tsx) |
| Lógica pura do fluxo e da compatibilidade | [`bookingFlowPlan.ts`](frontend/src/components/agenda/booking/bookingFlowPlan.ts), [`compatibleProfessionals.ts`](frontend/src/components/agenda/booking/compatibleProfessionals.ts) |
| Design system | [`frontend/src/ui/`](frontend/src/ui/) |

O modelo de dados simplificado (cliente, unidade, profissional, serviço, agendamento, itens, dias de trabalho e bloqueios), com DDL, está em [documentacao/07-modelagem-banco.md](documentacao/07-modelagem-banco.md). É uma representação acadêmica, **não** o banco de produção.

## Galeria de telas

As capturas de tela **ainda não foram registradas**; a galeria **não está concluída**. O roteiro com as telas, os nomes de arquivo e as regras de captura (somente dados fictícios) está em [documentacao/14-telas.md](documentacao/14-telas.md).

## Testes

| Situação | Resultado |
|---|---|
| Executados no **projeto comercial** (frontend, 28/11/2026) | 676 aprovados de 676. Resultado do projeto original, **não** deste repositório |
| Neste repositório, em ambiente de verificação temporário (backend) | 18 aprovados de 18 (`AppointmentServiceTest`, `ScheduleBlockRulesTest`, `ApiExceptionHandlerHttpStatusTest`) |
| Neste repositório (frontend) | 11 aprovados de 11 (`booking-logic.test.cjs`); verificação de tipos sem erros |
| **Não executados** | Testes de concorrência, de integração com banco real e de interface renderizada |

Como cada execução foi feita e suas limitações estão em [documentacao/12-testes.md](documentacao/12-testes.md). Não foi medida cobertura de código.

## Limitações da versão acadêmica

- não é executável de forma independente e **não** inclui autenticação, autorização nem isolamento entre estabelecimentos nos exemplos;
- os arquivos adaptados **não são equivalentes** aos originais comerciais;
- o controle de concorrência é apenas descrito, sem código;
- a equivalência entre a oferta de horários e a criação é parcial;
- sem testes de integração, de interface renderizada e de concorrência neste repositório;
- sem verificação em dispositivos e sem medições de desempenho;
- telas ainda não capturadas.

Lista completa e considerações finais em [documentacao/13-consideracoes-finais.md](documentacao/13-consideracoes-finais.md). Os diferenciais técnicos do produto (arquitetura SaaS, concorrência, confirmações, pagamentos, comunicação, controle de acesso) são descritos de forma **conceitual** em [documentacao/15-diferenciais-tecnicos.md](documentacao/15-diferenciais-tecnicos.md).

## Autoria

**Cristiano Rocha Nascimento**

Bacharelado em Engenharia de Software · UniCesumar — Universidade Cesumar · Maringá — PR<br>
Trabalho de Conclusão de Curso II (TCC II) · 2026

Todos os direitos reservados. Este repositório não adota licença de código aberto.
