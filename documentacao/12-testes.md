# 12. Testes

Este documento distingue quatro situações que não devem ser confundidas: (A) testes executados no **projeto comercial original**; (B) testes originais **selecionados para apresentação**; (C) testes **adaptados ou escritos** para esta versão; e (D) testes **efetivamente executados neste repositório acadêmico**. Nenhuma cobertura de código foi medida; por isso não há percentual de cobertura.

## 12.1 (A) Execução no projeto comercial original

| Projeto | O que foi executado | Resultado | Observação |
|---|---|---|---|
| Frontend original | Suíte completa (`node --test scripts/tests/*.test.cjs`), em 28/11/2026 | 676 testes executados, 676 aprovados | Executada sobre a cópia de trabalho do projeto, que continha alterações ainda não registradas em commit. **Este resultado pertence ao projeto original e não é resultado de execução deste repositório.** |
| Backend original | Não foi executada a suíte completa nesta preparação | Sem resultado a informar | O projeto possui 174 arquivos de teste (contagem de arquivos, não de casos). Parte deles (por exemplo, os de concorrência) exige Docker. |

## 12.2 (B) Testes originais selecionados, sem alteração

| Arquivo | Finalidade |
|---|---|
| `backend/src/test/.../common/ApiExceptionHandlerHttpStatusTest.java` | Verifica que o tratador de erros responde `405` com o cabeçalho `Allow`, `415` com `Accept`, aceita JSON válido e transforma exceção genérica em `500`. |

## 12.2.1 Testes originais **não** incluídos, e por quê

| Teste original | Finalidade | Motivo da exclusão |
|---|---|---|
| `AppointmentConcurrencyTest` (backend) | Verifica que reservas simultâneas têm exatamente um vencedor, que remarcações cruzadas não geram impasse e que contenção vira conflito temporário | Exercita o mecanismo proprietário de controle de concorrência, que não é publicado (ver [15](15-diferenciais-tecnicos.md)); exige Docker |
| Testes de pagamentos, planos, comunicação e administração | Módulos comerciais | Fora do escopo acadêmico |
| Demais testes de frontend que leem o texto de telas e componentes | Garantem a fiação de telas do produto | Dependem de arquivos não incluídos |

## 12.3 (C) Testes adaptados e escritos para esta versão

| Arquivo | Origem | O que verifica |
|---|---|---|
| `backend/src/test/.../appointment/AppointmentServiceTest.java` | **Adaptado** de `AppointmentServiceTest` (6 de 8 cenários derivam de testes originais, reescritos para o serviço simplificado) | Criação com cálculo de horário final e valor; profissional fora da unidade; cancelamento fora e dentro do prazo; transição de status permitida; estado final bloqueado |
| (mesmo arquivo) | **Escrito para esta versão** (2 cenários) | Conflito de horário; agendamento cancelado não conflita |
| `backend/src/test/.../appointment/ScheduleBlockRulesTest.java` | **Escrito para esta versão** | Regras `DIA`, `SLOT` e `INTERVALO`, limites encostados e bloqueio mal formado |
| `frontend/scripts/tests/booking-logic.test.cjs` | **Adaptado** de `booking-flows-f6.test.cjs` e `booking-no-professional.test.cjs` | Ordem das etapas, revalidação das seleções, profissionais compatíveis e estados de erro. Foram mantidos só os cenários de lógica pura |

Os arquivos adaptados e escritos trazem cabeçalho com a origem; os originais (cópias sem alteração) são identificados nos READMEs de `backend/` e `frontend/`.

## 12.4 (D) Execuções efetivamente realizadas neste repositório

As execuções foram feitas em 28/11/2026 por **ambiente de verificação temporário**, fora deste repositório, porque ele não é executável de forma independente (não possui `pom.xml`, `package.json` nem as dependências omitidas).

| Verificação | Como foi feita | Resultado |
|---|---|---|
| Backend: compilação e testes unitários | Cópia temporária dos fontes de `backend/` com um `pom.xml` mínimo (Spring Boot 3.1.1) e **stubs** das seis interfaces de repositório omitidas; Maven em modo offline; execução em Java 21 (o projeto original usa Java 17 como nível de compilação) | 18 testes executados (8 + 6 + 4), 18 aprovados, sem falhas |
| Frontend: testes de lógica | `node --test` sobre `booking-logic.test.cjs`, com o pacote `sucrase` obtido da pasta `node_modules` do projeto comercial por `NODE_PATH` (nenhuma instalação foi feita neste repositório) | 11 testes executados, 11 aprovados |
| Frontend: verificação de tipos | `tsc` em modo estrito sobre uma cópia temporária dos fontes de `frontend/`, com **stubs** dos módulos omitidos (tema, estados vazios, campos de formulário) | Sem erros |

### O que **não** foi executado

- Testes de concorrência (exigem Docker e não estão incluídos).
- Testes de integração com banco de dados real.
- Qualquer tela em dispositivo ou navegador: os componentes de interface foram verificados quanto a **tipos**, mas **não** foram renderizados nem exercitados.
- Os stubs usados na verificação não fazem parte do repositório e simplificam o comportamento dos módulos omitidos; os resultados valem para o código selecionado nessa configuração.

## 12.5 Estratégia de testes

- **Regras puras** (bloqueios, sobreposição, ordem das etapas, profissionais compatíveis) são testadas sem dependências de aplicação (sem Spring, banco ou rede), usando apenas o framework de testes.
- **Services** são testados com repositórios simulados (Mockito) e relógio fixo (`Clock.fixed`), o que torna determinísticas as regras que dependem do horário atual.
- **Contratos de erro** são testados no nível HTTP simulado (`MockMvc` standalone).
- **Concorrência** é testada, no projeto original, com banco real em contêiner, pois depende do comportamento de bloqueios do banco.

Anterior: [11. Segurança](11-seguranca.md) · Próximo: [13. Considerações finais](13-consideracoes-finais.md).
