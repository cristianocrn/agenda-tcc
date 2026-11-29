# Backend — seleção de código

Seleção de arquivos do backend do sistema de agendamento (Java 17, Spring Boot 3.1.1, JPA/MySQL), preservando a estrutura de pacotes `br.com.cristiano.api`. O conteúdo é de **fins acadêmicos** e **não é executável de forma independente**: não há `pom.xml`, configuração, banco nem as dependências listadas em [Dependências referenciadas e não incluídas](#dependências-referenciadas-e-não-incluídas).

Explicação detalhada em [../documentacao/08-backend.md](../documentacao/08-backend.md).

## Classificação dos arquivos

- **ORIGINAL**: copiado sem alteração do projeto comercial.
- **ADAPTADO**: simplificado a partir de um arquivo do projeto comercial. O cabeçalho do arquivo registra a origem e o que foi removido. **Não é equivalente** à implementação integral.
- **ESCRITO**: escrito para a versão acadêmica.

Em `src/main/java/br/com/cristiano/api/`:

| Arquivo | Tipo | Observação |
|---|---|---|
| `application/appointment/AppointmentController` | ADAPTADO | Sem autenticação, autorização, checkout nem edição de dados |
| `application/appointment/AppointmentService` | ADAPTADO | Mantém as validações e a máquina de estados; sem concorrência, janela de agendamento, perfis, pagamentos, planos e notificações |
| `application/appointment/ScheduleBlockRules` | ORIGINAL | Regra de bloqueios e sobreposição |
| `application/appointment/dto/AppointmentRequestDTO` | ADAPTADO | Sem campos de pagamento, planos, campanhas e comunicação |
| `application/appointment/dto/AppointmentResponseDTO` | ADAPTADO | Sem pagamento, sinal e confirmação |
| `application/appointment/dto/UpdateAppointmentStatusRequest` | ADAPTADO | Sem forma de pagamento |
| `application/appointment/dto/AvailableSlotResponseDTO` | ORIGINAL | |
| `application/catalog/ProfessionalCatalogService` | ADAPTADO | Só `findAvailableSlots`; sem política de janela, imagens e listagens |
| `application/catalog/ProfessionalController` | ADAPTADO | Só o endpoint de horários |
| `application/common/ApiExceptionHandler` | ADAPTADO | Sem tratadores de cobrança, comunicação e sessão global |
| `domain/entity/Agendamento` | ADAPTADO | Sem estabelecimento, usuário e colunas de pagamento, confirmação e comunicação |
| `domain/entity/AgendamentoServico` | ORIGINAL | |
| `domain/entity/BloqueioAgendaProfissional` | ORIGINAL | |
| `domain/entity/Cliente` | ADAPTADO | Só identificação e contato |
| `domain/entity/Profissional` | ADAPTADO | Só identificação e jornada; sem coleções de associação |
| `domain/entity/Servico` | ADAPTADO | Sem categoria e imagem |
| `domain/entity/Unidade` | ADAPTADO | Só nome, endereço e cidade |
| `domain/enums/StatusAgendamento` | ADAPTADO | Cinco estados do fluxo básico |
| `domain/enums/TipoBloqueioAgenda` | ORIGINAL | |
| `domain/exception/ConflictException` | ORIGINAL | |
| `infra/repository/AgendamentoRepository` | ADAPTADO | Três consultas derivadas |
| `infra/repository/ProfissionalRepository` | ADAPTADO | Duas consultas derivadas |
| `infra/repository/ServicoRepository` | ADAPTADO | Duas consultas derivadas |

Em `src/test/java/br/com/cristiano/api/application/`:

| Arquivo | Tipo | Observação |
|---|---|---|
| `common/ApiExceptionHandlerHttpStatusTest` | ORIGINAL | |
| `appointment/AppointmentServiceTest` | ADAPTADO | 8 cenários (6 derivados de testes originais e 2 escritos); ver o cabeçalho |
| `appointment/ScheduleBlockRulesTest` | ESCRITO | Documenta a regra de bloqueios |

**Total:** 26 arquivos — 7 originais, 18 adaptados, 1 escrito.

## Contrato da API

Incluído neste repositório: ver [08-backend.md, seção 8.2](../documentacao/08-backend.md#82-api-rest-incluída).

Usado pelo frontend, **não incluído** (existe no produto):

| Endpoint | Uso no frontend |
|---|---|
| `GET /api/services` | Lista de serviços da etapa 1 |
| `GET /api/professionals/by-unit/{unitId}` | Profissionais candidatos |
| `GET /api/professionals/{id}/services` | Serviços de cada profissional (compatibilidade) |

## Dependências referenciadas e não incluídas

Os arquivos adaptados referenciam estas interfaces e entidades, omitidas por não serem necessárias à demonstração:

| Item | Papel | Assinaturas usadas |
|---|---|---|
| `ClienteRepository`, `UnidadeRepository` | Repositórios | `findById` (herdado de `JpaRepository`) |
| `ProfissionalServicoRepository` | Profissional realiza o serviço | `boolean existsByProfissionalIdAndServicoId(Long, Long)` |
| `ProfissionalUnidadeRepository` | Profissional atua na unidade | `boolean existsByProfissionalIdAndUnidadeId(Long, Long)` |
| `ProfissionalDiaTrabalhoRepository` | Dia da semana trabalhado (0 = domingo) | `boolean existsByProfissionalIdAndDiaSemana(Long, int)` |
| `BloqueioAgendaProfissionalRepository` | Bloqueios ativos de uma data | `List<BloqueioAgendaProfissional> findByProfissionalIdAndDataBloqueioAndAtivoTrue(Long, LocalDate)` |
| Entidades `ProfissionalServico`, `ProfissionalUnidade`, `ProfissionalDiaTrabalho` | Tabelas de associação | Descritas em [07-modelagem-banco.md](../documentacao/07-modelagem-banco.md) |
| Bean `java.time.Clock` | Relógio injetado em `AppointmentService` e `ProfessionalCatalogService` | Em uma montagem Spring, declarar um `@Bean Clock`; nos testes usa-se `Clock.fixed(...)` |
| Bibliotecas | Spring Boot 3.1.1 (Web, Data JPA), springdoc-openapi 2.2.0, Jakarta Persistence, SLF4J | |
| Bibliotecas de teste | JUnit 5, Mockito, Spring Test (`MockMvc`) e Hamcrest, fornecidos por `spring-boot-starter-test` | |

## Omitido propositalmente

Autenticação e autorização, isolamento entre estabelecimentos, controle de concorrência de reservas, pagamentos, planos, comunicação com clientes, notificações e administração da plataforma. Ver [../documentacao/15-diferenciais-tecnicos.md](../documentacao/15-diferenciais-tecnicos.md).
