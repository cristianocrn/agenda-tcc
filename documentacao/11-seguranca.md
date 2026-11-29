# 11. Segurança

## 11.1 Aviso sobre esta versão

**O código incluído neste repositório não implementa autenticação, autorização nem isolamento entre estabelecimentos.** Essas camadas existem no produto comercial e foram removidas dos exemplos para manter o foco acadêmico. Em particular, na versão acadêmica o cliente é informado no pedido (`customerId`), e o histórico recebe o cliente como parâmetro; no produto, a identidade vem do usuário autenticado. **Os exemplos não devem ser usados em produção.**

## 11.2 O que o produto comercial faz (descrição conceitual)

Esta seção descreve, sem detalhes de implementação, medidas verificadas no código do produto:

- **Autenticação por sessão com token** enviado em cabeçalho de autorização; o cliente HTTP trata sessão expirada ou inválida.
- **Autorização por perfil**: as rotas são restritas por papéis (cliente, profissional, recepção, administrador e administrador da plataforma) por meio de anotações de segurança no nível dos métodos; operações como atualizar status e cancelar verificam a titularidade e o perfil do usuário.
- **Isolamento de dados entre estabelecimentos**, aplicado pelo servidor a cada requisição.
- **Tratamento de erros sem vazamento**: respostas de erro interno exibem mensagem genérica; detalhes técnicos permanecem no log do servidor (comportamento presente em `ApiExceptionHandler`, incluído).
- **Valores monetários em tipo decimal** e validações de entrada no servidor, nunca confiando apenas no aplicativo.

## 11.3 Boas práticas demonstradas no código incluído

| Prática | Onde |
|---|---|
| Validação de todas as entradas no servidor | `AppointmentService.validateRequest` e demais `validate*` |
| Mensagem de erro 500 genérica | `ApiExceptionHandler` |
| Separação entre DTO e entidade | `application/appointment/dto` |
| Recusa de transições de estado inválidas | `ALLOWED_TRANSITIONS` |
| Segredos fora do código | O cliente HTTP lê a URL da API de variável de ambiente e o token de um provedor injetado |

## 11.4 Proteção do conteúdo deste repositório

Antes de qualquer publicação, os arquivos selecionados passaram por uma revisão em etapas:

1. revisão individual de cada arquivo;
2. varredura local por expressões regulares (tokens, chaves, senhas, domínios, endereços IP, e-mails, telefones e identificadores);
3. varredura com o Gitleaks;
4. verificação de arquivos ocultos, metadados e imagens;
5. revisão independente do material por um segundo revisor;
6. conferência da lista final de arquivos publicáveis.

Os resultados estão registrados no relatório de entrega. Nenhum dado real de clientes, credencial, endereço de ambiente privado ou arquivo de configuração de produção foi incluído; os nomes e valores usados em testes e exemplos são fictícios.

Anterior: [10. Fluxo de agendamento](10-fluxo-agendamento.md) · Próximo: [12. Testes](12-testes.md).
