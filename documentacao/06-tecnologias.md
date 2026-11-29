# 6. Tecnologias

As versões abaixo foram lidas dos arquivos de configuração dos projetos originais (`pom.xml` e `package.json`) na data da preparação deste repositório.

## 6.1 Backend

| Tecnologia | Versão | Uso |
|---|---|---|
| Java | 17 | Linguagem (nível de compilação definido no projeto) |
| Spring Boot | 3.1.1 | Base da aplicação |
| Spring Web | (gerenciada pelo Spring Boot) | Controllers REST |
| Spring Data JPA / Hibernate | (gerenciada pelo Spring Boot) | Persistência objeto-relacional |
| springdoc-openapi | 2.2.0 | Documentação OpenAPI da API (anotações `@Tag` e `@Operation`) |
| MySQL | conector 8.0.33 | Banco de dados relacional de produção |
| H2 | (gerenciada pelo Spring Boot) | Banco em memória usado em testes do projeto original |
| JUnit 5 e Mockito | (via `spring-boot-starter-test`) | Testes unitários |
| Testcontainers (MySQL) | 2.0.5 | Testes de integração e de concorrência do projeto original (exigem Docker) |

O produto comercial usa ainda Spring Security, validação, e-mail, monitoramento (Actuator) e JWT, que não são exercitados no código selecionado.

## 6.2 Frontend

| Tecnologia | Versão | Uso |
|---|---|---|
| TypeScript | ~5.9.2 | Linguagem, em modo estrito |
| React | 19.1.0 | Biblioteca de interface |
| React Native | 0.81.5 | Componentes nativos e web |
| Expo | ~54.0.33 | Plataforma de build e execução (Android e web) |
| Expo Router | ~6.0.23 | Roteamento por arquivos |
| @expo/vector-icons | ^15.1.1 | Ícones |
| react-native-safe-area-context | ~5.6.0 | Áreas seguras (rodapé fixo) |
| `node:test` | embutido no Node.js | Testes automatizados da lógica de fluxo |

## 6.3 Plataformas de execução

- **Web (PWA):** o aplicativo pode ser instalado a partir do navegador.
- **Android:** build nativo pelo Expo.
- **iPhone:** uso pelo PWA instalado a partir do navegador. Não foi verificada, nesta entrega, a existência de build nativo para iOS.

## 6.4 Ferramentas usadas na elaboração deste repositório

O Gitleaks e uma varredura local por expressões regulares foram usados na revisão de segurança dos arquivos publicados (ver [11-seguranca.md](11-seguranca.md)).

Anterior: [5. Arquitetura](05-arquitetura.md) · Próximo: [7. Modelagem do banco de dados](07-modelagem-banco.md).
