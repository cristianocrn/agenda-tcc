# 13. Considerações finais

## 13.1 Síntese

O trabalho apresenta o núcleo técnico de um sistema de agendamento real: um backend em camadas que valida e cria agendamentos com regras consistentes, um modelo de dados relacional com restrições de integridade, um frontend em React Native com componentes de etapa reutilizáveis, comunicação tipada com a API e uma estratégia de testes que combina lógica pura, serviços com repositórios simulados e contratos de erro.

O ponto de projeto mais relevante é a **redução da divergência entre o que é oferecido e o que é aceito**: a disponibilidade e a criação compartilham as regras de bloqueio e de sobreposição, e o servidor sempre revalida a reserva no momento da confirmação, tratando a recusa como parte normal do fluxo do aplicativo. A equivalência entre as duas operações é **parcial** (ver 13.2, itens 11 a 13).

## 13.2 Limitações da versão acadêmica

1. **Não é executável de forma independente.** Faltam dependências (tema do aplicativo, repositórios de associação, módulos de segurança e outros), listadas nos READMEs de `backend/` e `frontend/`.
2. **Simplificações explícitas.** Os arquivos adaptados não são equivalentes aos originais: removem segurança, isolamento entre estabelecimentos, pagamentos, comunicação, janela de agendamento, controle de concorrência e outros módulos. Cada cabeçalho registra o que foi removido.
3. **Sem autenticação nem autorização** nos exemplos (ver [11-seguranca.md](11-seguranca.md)).
4. **Concorrência apenas descrita.** O mecanismo é explicado conceitualmente, sem código e sem testes neste repositório.
5. **Testes limitados.** Os resultados executados cobrem a lógica selecionada (ver [12-testes.md](12-testes.md)); não há testes de integração, de interface renderizada nem de concorrência neste repositório, e não foi medida cobertura.
6. **Sem verificação em dispositivos.** A responsividade e a acessibilidade foram avaliadas pela leitura do código, não por testes em aparelhos ou com leitores de tela.
7. **Telas ainda não registradas.** A galeria de [14-telas.md](14-telas.md) contém o roteiro de captura, mas não imagens.
8. **Sem medições de desempenho ou escalabilidade.** Nenhuma afirmação quantitativa é feita.
9. **Contrato da API parcial.** O frontend usa endpoints (listagens de serviços e de profissionais) que não fazem parte do backend acadêmico.
10. **Ferramenta de varredura de segredos** é uma varredura automática e não garante a ausência absoluta de informações sensíveis; houve também revisão manual.

11. **Contratos diferentes entre disponibilidade e criação.** A disponibilidade descarta datas e horários passados e gera uma grade por intervalo; a criação, na versão acadêmica, não repete a verificação de horário passado nem exige que o início esteja na grade. A criação exige cliente, unidade e serviços sem repetição; a consulta de horários não recebe cliente nem unidade.
12. **Atendimentos que cruzam a meia-noite não são tratados.** O horário final é calculado com `LocalTime.plusMinutes`, que volta ao início do dia ao passar da meia-noite, e a duração do serviço não é validada como positiva. Considera-se que jornada e atendimento ocorrem no mesmo dia. (Observação registrada sobre o código original; não foi corrigida.)
13. **Cancelamento e atualização de status têm regras distintas.** `PATCH /cancel` aplica o prazo mínimo e grava `CANCELADO` sem verificar o estado anterior; `PATCH /status` valida a transição (e aceita repetir o estado atual), mas não aplica o prazo, pois no produto essa operação é restrita à equipe. O limite do prazo é inclusivo: cancelar exatamente 120 minutos antes é permitido.

## 13.3 Possibilidades de evolução

Sem compromisso de entrega, e apenas como direções técnicas:

- tornar o repositório executável (projeto Maven mínimo, banco em memória e dados de demonstração), o que seria uma proposta separada;
- testes de integração com banco real e testes de concorrência;
- validação de acessibilidade com leitores de tela e testes de interface automatizados;
- evolução do modelo de disponibilidade (por exemplo, pausas recorrentes e lista de espera);
- documentação formal da API (OpenAPI) a partir das anotações já existentes.

## 13.4 Autoria

Projeto e desenvolvimento: **Cristiano Rocha Nascimento**.

- **Instituição:** UniCesumar — Universidade Cesumar, Maringá — PR
- **Curso:** Bacharelado em Engenharia de Software
- **Disciplina:** Trabalho de Conclusão de Curso II (TCC II)
- **Ano:** 2026

Anterior: [12. Testes](12-testes.md) · Próximo: [14. Telas](14-telas.md).
