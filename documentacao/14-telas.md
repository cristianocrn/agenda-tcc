# 14. Galeria de telas

> **Estado atual: nenhuma captura de tela foi incluída.** Nesta fase não havia imagens adequadas (sem dados reais e provenientes de ambiente demonstrativo). Nenhuma imagem ilustrativa é apresentada como tela real. Este documento define as telas a registrar e as regras de captura; as imagens devem ser adicionadas depois em [`imagens/`](imagens/README.md).

## 14.1 Regras de captura

- Usar **somente** um ambiente de demonstração com dados fictícios (nomes, telefones e e-mails inventados).
- **Nunca** capturar ambientes de produção.
- Conferir a barra do navegador, abas e notificações do sistema, que podem expor dados pessoais ou endereços privados.
- Remover os metadados (EXIF) das imagens antes de adicioná-las.
- Formato sugerido: PNG, largura de 390 px para celular e 1280 px para computador; nome do arquivo conforme a tabela.

## 14.2 Roteiro de telas

| # | Tela | Perfil | Plataforma | Arquivo a criar | O que deve aparecer | Situação |
|---|---|---|---|---|---|---|
| 1 | Login | Cliente | Celular | `imagens/01-login.png` | Campos de acesso, sem credenciais reais | Pendente |
| 2 | Home do cliente | Cliente | Celular | `imagens/02-home-cliente.png` | Atalho para agendar e próximos agendamentos fictícios | Pendente |
| 3 | Seleção de serviços | Cliente | Celular | `imagens/03-selecao-servicos.png` | Lista de serviços, busca, seleção e total no rodapé | Pendente |
| 4 | Seleção de profissionais | Cliente | Celular | `imagens/04-selecao-profissionais.png` | Lista de profissionais compatíveis | Pendente |
| 5 | Seleção de data e horário | Cliente | Celular | `imagens/05-data-horario.png` | Faixa de dias e horários em manhã, tarde e noite | Pendente |
| 6 | Confirmação | Cliente | Celular | `imagens/06-confirmacao.png` | Resumo com serviços, valor, data e duração | Pendente |
| 7 | Histórico de agendamentos | Cliente | Celular | `imagens/07-historico.png` | Lista com status e botão de cancelar | Pendente |
| 8 | Dashboard administrativo | Administrador | Computador | `imagens/08-dashboard-admin.png` | Indicadores com dados fictícios | Pendente |
| 9 | Agenda do estabelecimento | Equipe | Computador | `imagens/09-agenda-estabelecimento.png` | Agenda do dia com agendamentos fictícios | Pendente |
| 10 | Cadastro de serviços | Administrador | Computador | `imagens/10-cadastro-servicos.png` | Lista e formulário de serviço | Pendente |
| 11 | Cadastro de profissionais | Administrador | Computador | `imagens/11-cadastro-profissionais.png` | Lista e formulário com jornada e dias de trabalho | Pendente |
| 12 | Configuração do estabelecimento | Administrador | Computador | `imagens/12-configuracao-estabelecimento.png` | Configurações gerais, sem endereço real nem chaves | Pendente |

As telas 8 a 12 pertencem à área administrativa do produto comercial, cujo código **não** está neste repositório; as imagens, se incluídas, servem apenas para ilustrar a experiência, sem expor configurações internas.

## 14.3 Como a galeria será apresentada

Depois de capturadas, as imagens serão inseridas aqui com a sintaxe `![Descrição](imagens/01-login.png)`, cada uma com uma legenda que informe o perfil, a plataforma e a data da captura.

Anterior: [13. Considerações finais](13-consideracoes-finais.md) · Próximo: [15. Diferenciais técnicos](15-diferenciais-tecnicos.md).
