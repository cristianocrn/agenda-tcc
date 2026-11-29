# 15. Diferenciais técnicos

Este documento descreve, **de forma conceitual**, características do produto comercial que vão além do código selecionado neste repositório. Nenhuma implementação, credencial, endpoint privado ou estrutura comercial detalhada é apresentada.

**Critério de classificação.** "Implementado" significa que há código correspondente no projeto original, verificado por leitura durante a preparação deste repositório. **Não significa** que o comportamento tenha sido validado em produção ou medido; esta entrega não inclui avaliação operacional. As funcionalidades são agrupadas em *implementadas*, *em desenvolvimento ou validação* e *possibilidades futuras* na seção [15.12](#1512-situação-das-funcionalidades).

## 15.1 Arquitetura SaaS

O produto é oferecido como serviço para vários estabelecimentos a partir de uma mesma instalação. Cada estabelecimento tem identidade própria (nome, domínio, aparência), equipe e dados próprios, e existe uma área de administração da plataforma para cadastro e acompanhamento dos estabelecimentos. *Situação: implementado.*

## 15.2 Isolamento de dados entre estabelecimentos

O servidor identifica o estabelecimento de cada requisição e aplica essa identificação em toda a leitura e escrita, de modo que um estabelecimento não acesse dados de outro. Nas tabelas de dados do produto, os registros carregam o identificador do estabelecimento (omitido, por isso, dos exemplos deste repositório). *Situação: implementado.* *Não foi realizado teste de invasão ou auditoria externa.*

## 15.3 Controle de concorrência

**Problema.** Dois clientes podem tentar reservar o mesmo horário do mesmo profissional ao mesmo tempo. Como a regra de conflito é uma sobreposição de intervalos, ela não pode ser garantida por uma simples restrição de unicidade no banco; sem controle, as duas verificações poderiam passar antes de qualquer gravação.

**Abordagem conceitual** (verificada no código e nos testes do projeto original):

1. Toda operação que **ocupa** horário (criar ou remarcar) ou que altera a disponibilidade (por exemplo, bloquear a agenda) é **serializada por profissional**: operações sobre o mesmo profissional passam a ser executadas uma de cada vez.
2. Só depois de obter o bloqueio, o servidor executa as verificações de conflito e a gravação, de modo que a segunda operação enxerga a reserva já efetivada pela primeira e a recusa.
3. Quando uma operação envolve mais de um profissional, a serialização segue uma ordem consistente, o que evita impasses (*deadlocks*) entre operações cruzadas.
4. A espera pelo bloqueio é **limitada**. Se o tempo se esgota, ou se o banco sinaliza impasse, o servidor responde `409` com a mensagem "Agenda ocupada no momento, tente novamente." (tratamento presente em `ApiExceptionHandler`, incluído). O aplicativo trata essa resposta como parte do fluxo normal.
5. Profissionais diferentes não competem entre si: o bloqueio é por profissional, não global.
6. A serialização é liberada ao final da operação, inclusive em caso de falha.

**Testes.** O projeto original possui testes de concorrência com banco de dados real em contêiner, cujos cenários incluem: criações simultâneas para o mesmo profissional com exatamente um vencedor; criação contra remarcação; remarcações cruzadas sem impasse; profissionais diferentes em paralelo; bloqueio de agenda contra criação; e esgotamento do tempo de espera como conflito temporário. *Estes testes não estão incluídos neste repositório e não foram executados nesta entrega.*

*Situação: implementado.* O código foi omitido deste repositório por tratar-se de mecanismo do produto comercial.

## 15.4 Prevenção de agendamentos conflitantes

Em camadas: (1) a **disponibilidade** só oferece horários livres, usando as mesmas regras da criação; (2) a **criação** revalida tudo no servidor, incluindo sobreposição com agendamentos não cancelados e bloqueios de agenda; (3) o **controle de concorrência** da seção anterior fecha a janela entre a verificação e a gravação. Os itens (1) e (2) estão exemplificados neste repositório. *Situação: implementado.*

## 15.5 Confirmações automatizadas

O produto possui um fluxo de confirmação de presença: o agendamento pode passar por um estado de confirmação pendente, receber uma solicitação ao cliente e ser cancelado automaticamente se não houver resposta dentro de um prazo configurável, liberando o horário. *Situação: implementado (código verificado); não incluído neste repositório.*

## 15.6 Integração com pagamentos digitais

O produto permite exigir um sinal no ato do agendamento, com cobrança por meio de pagamento digital instantâneo, acompanhamento do pagamento e cancelamento do agendamento quando o sinal não é pago no prazo. *Situação: implementado (código verificado); não incluído neste repositório.* Detalhes de integração, provedores e credenciais não são apresentados.

## 15.7 Comunicação automatizada com clientes

O produto possui módulos de mensagens (confirmações, lembretes e campanhas), com registro do consentimento do cliente para cada tipo de comunicação, e notificações no próprio aplicativo (incluindo notificações web para aplicações instaladas). *Situação: implementado (código verificado); não incluído neste repositório.*

## 15.8 Gerenciamento de estabelecimentos

Há uma área restrita ao administrador da plataforma para cadastrar estabelecimentos, preparar sua configuração inicial (dados, temas, identidade e domínio), convidar o responsável e acompanhar o acesso. *Situação: implementado; não incluído neste repositório.*

## 15.9 Controle de acesso

O produto distingue perfis (cliente, profissional, recepção, administrador do estabelecimento e administrador da plataforma). Cada rota e cada operação sensível verifica o perfil e, quando aplicável, a titularidade do recurso. *Situação: implementado.* Ver [11-seguranca.md](11-seguranca.md).

## 15.10 Aplicação multiplataforma

Uma única base de código TypeScript (React Native com Expo) produz o aplicativo Android e a aplicação web instalável (PWA), usada também em iPhone. *Situação: implementado para Android e web.* Não foi verificada, nesta entrega, a distribuição de um aplicativo nativo para iOS.

## 15.11 Escalabilidade e testes automatizados

- **Escalabilidade.** Do ponto de vista de projeto, o bloqueio por profissional (e não global) permite que profissionais diferentes sejam atendidos em paralelo. **Nenhum teste de carga foi realizado nem há medições de capacidade**; portanto, não é feita nenhuma afirmação quantitativa sobre desempenho ou escala.
- **Testes automatizados.** O frontend original possui uma suíte de 676 testes que passou integralmente em 28/11/2026; o backend original possui 174 arquivos de teste, e a suíte completa não foi executada nesta preparação. Os resultados desta versão acadêmica estão em [12-testes.md](12-testes.md).

## 15.12 Situação das funcionalidades

| Funcionalidade | Situação |
|---|---|
| Fluxo de agendamento do cliente em etapas, histórico e cancelamento | Implementada (selecionada neste repositório) |
| Regras de disponibilidade e validação de conflitos | Implementada (selecionada) |
| Arquitetura SaaS e isolamento entre estabelecimentos | Implementada (não incluída) |
| Controle de concorrência de reservas | Implementada (conceito descrito; código não incluído) |
| Confirmação automática, sinal por pagamento digital, mensagens e notificações | Implementadas (não incluídas) |
| Administração da plataforma e preparação de estabelecimentos | Implementada (não incluída) |
| Controle de acesso por perfil | Implementada (omitida dos exemplos) |
| Migração do fluxo de reserva da equipe para o novo fluxo em etapas | Em desenvolvimento ou validação (hoje a equipe ainda usa o fluxo anterior) |
| Refinamentos da experiência da aplicação instalada em iPhone e Android | Em desenvolvimento ou validação |
| Validação do envio de e-mails transacionais em todos os provedores | Em desenvolvimento ou validação |
| Aplicativo nativo para iOS | Possibilidade futura (não verificada) |
| Lista de espera, pausas recorrentes e relatórios adicionais | Possibilidades futuras, sem compromisso |

Anterior: [14. Telas](14-telas.md) · Voltar ao [README](../README.md).
