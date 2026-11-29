# 4. Requisitos não funcionais

A tabela relaciona cada requisito à forma como ele é atendido no código selecionado. Quando o atendimento depende de código do produto comercial não incluído, isso é indicado. Nenhum requisito de desempenho foi medido neste trabalho; por isso não há valores numéricos de desempenho.

| Id | Requisito | Como é atendido | Situação |
|---|---|---|---|
| RNF01 | **Consistência**: a oferta de horários e a criação do agendamento devem aplicar as mesmas regras de bloqueio e de sobreposição. | `ScheduleBlockRules` é usada pelas duas operações. **Atendimento parcial:** os contratos de entrada e algumas validações diferem (por exemplo, a criação não repete a verificação de horário passado nem a aderência à grade de horários da disponibilidade; ver [13](13-consideracoes-finais.md)). | Incluído (parcial) |
| RNF02 | **Integridade sob concorrência**: duas reservas simultâneas não podem ocupar o mesmo horário. | Serialização por profissional no servidor e recusa com `409` em caso de contenção. | Conceito documentado; implementação no produto (ver [15](15-diferenciais-tecnicos.md)) |
| RNF03 | **Manutenibilidade**: separação de responsabilidades. | Camadas `application`, `domain` e `infra`; no app, componentes, serviços e lógica pura separados. | Incluído |
| RNF04 | **Tipagem e contratos explícitos**. | DTOs no backend; tipos TypeScript e mapeamento explícito no app. | Incluído |
| RNF05 | **Tratamento padronizado de erros**, sem expor detalhes internos. | `ApiExceptionHandler` devolve `error` e `message`; o erro 500 mostra mensagem genérica. | Incluído |
| RNF06 | **Acessibilidade** da interface de reserva. | Papéis e rótulos de acessibilidade, estados `selected` e `disabled`, alvo mínimo de toque de 44 px, avisos com `accessibilityRole="alert"`. | Incluído (ver [09](09-frontend.md)); não foi realizada auditoria com tecnologias assistivas |
| RNF07 | **Responsividade**. | Quantidade de colunas dos cartões e dos horários varia com a largura disponível; rodapé respeita a área segura do dispositivo. | Incluído; não foi testado em dispositivos nesta entrega |
| RNF08 | **Multiplataforma**. | Uma base de código TypeScript para Android e web (PWA). | Produto; ver [06](06-tecnologias.md) |
| RNF09 | **Segurança**: autenticação, autorização por perfil e isolamento entre estabelecimentos. | Implementados no produto; omitidos nesta versão. | Ver [11](11-seguranca.md) |
| RNF10 | **Testabilidade**. | Relógio injetado (`Clock`) no backend; lógica de fluxo pura no app; testes unitários com mocks. | Incluído |

Anterior: [3. Requisitos funcionais](03-requisitos-funcionais.md) · Próximo: [5. Arquitetura](05-arquitetura.md).
