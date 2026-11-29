# 1. Visão geral

## 1.1 Contexto

Este repositório documenta o desenvolvimento de um sistema de agendamento de serviços para estabelecimentos de atendimento por horário marcado (por exemplo, barbearias e salões). O sistema existe como produto comercial, composto por duas aplicações:

- **`agenda-api`**: servidor de regras de negócio e persistência (Java, Spring Boot, MySQL);
- **`agenda-app`**: aplicativo do cliente e da equipe (TypeScript, React Native e Expo), executável como aplicativo Android e como aplicação web instalável (PWA).

Este repositório acadêmico reúne uma **seleção** de códigos, diagramas e documentação desse sistema, para fins de avaliação do trabalho de conclusão de curso. A implementação integral do produto comercial não faz parte deste material.

## 1.2 Problema identificado

Estabelecimentos que atendem por horário marcado costumam receber pedidos por mensagens e telefonemas, controlar a agenda em papel ou planilhas e conciliar manualmente o que cada profissional faz, quando trabalha e quanto cobra. Os problemas recorrentes são:

- horários marcados em duplicidade para o mesmo profissional;
- ofertas de horários em que o profissional não trabalha, está bloqueado ou não comporta a duração do serviço;
- falta de histórico acessível ao cliente e de uma forma simples de cancelar;
- tempo da equipe gasto em atendimento de agenda em vez de atendimento ao cliente.

> Observação: a descrição acima é a motivação do projeto, e não resultado de uma pesquisa formal realizada neste trabalho. Nenhuma estatística de mercado é apresentada.

## 1.3 Justificativa

Um agendamento correto depende de regras que se combinam: a duração soma-se aos serviços escolhidos, o profissional precisa realizar todos eles, trabalhar naquele dia e naquela unidade, não estar bloqueado e não ter outro atendimento sobreposto. Implementar essas regras em um servidor único, compartilhando entre o que é **oferecido** e o que é **aceito** as regras de bloqueio e de sobreposição, é o núcleo técnico deste projeto e permite exercitar conceitos de engenharia de software: arquitetura em camadas, modelagem relacional, API REST, testes automatizados, usabilidade e controle de concorrência.

## 1.4 Público-alvo

- **Cliente final**: escolhe serviços, profissional, data e horário pelo celular ou navegador, consulta o histórico e cancela.
- **Profissionais e recepção**: acompanham a agenda e atualizam o andamento dos atendimentos.
- **Administrador do estabelecimento**: cadastra serviços, profissionais e unidades, define jornadas e bloqueios.

## 1.5 Escopo deste repositório

| Incluído (seleção) | Não incluído (produto comercial) |
|---|---|
| Fluxo de agendamento do cliente: serviço, profissional, data e horário, confirmação, histórico e cancelamento | Isolamento de dados entre estabelecimentos (SaaS) |
| Regras de validação e de disponibilidade de horários | Planos, assinaturas e cobrança |
| Entidades, repositórios, DTOs, tratamento de erros | Pagamentos digitais e conciliação |
| Componentes de interface e design system | Comunicação automatizada com clientes |
| Testes representativos | Administração da plataforma e provisionamento de estabelecimentos |

As limitações da versão acadêmica estão em [13-consideracoes-finais.md](13-consideracoes-finais.md).

Próximo: [2. Objetivos](02-objetivos.md).
