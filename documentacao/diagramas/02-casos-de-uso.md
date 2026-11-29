# Diagrama de casos de uso

O Mermaid não possui notação nativa de casos de uso; o diagrama usa um fluxograma em que os atores aparecem à esquerda e os casos de uso em elipses. Cada caso de uso corresponde a uma funcionalidade existente no sistema comercial. Os casos marcados com **(incluído)** têm código de exemplo neste repositório.

```mermaid
flowchart LR
    CLI(["Cliente"])
    PRO(["Profissional"])
    ADM(["Administrador do estabelecimento"])

    subgraph Agendamento["Agendamento"]
        UC1(["Escolher serviços (incluído)"])
        UC2(["Escolher profissional compatível (incluído)"])
        UC3(["Consultar horários disponíveis (incluído)"])
        UC4(["Confirmar agendamento (incluído)"])
        UC5(["Consultar histórico (incluído)"])
        UC6(["Cancelar agendamento (incluído)"])
    end

    subgraph Operacao["Operação do estabelecimento"]
        UC7(["Acompanhar a agenda"])
        UC8(["Atualizar status do atendimento (incluído)"])
        UC9(["Bloquear horários da agenda"])
    end

    subgraph Cadastros["Cadastros"]
        UC10(["Gerenciar serviços"])
        UC11(["Gerenciar profissionais"])
        UC12(["Gerenciar unidades"])
    end

    CLI --> UC1 & UC2 & UC3 & UC4 & UC5 & UC6
    PRO --> UC7 & UC8
    ADM --> UC7 & UC8 & UC9 & UC10 & UC11 & UC12

    UC4 -. "inclui" .-> UC3
    UC2 -. "depende de" .-> UC1
```

> O perfil de recepção e o perfil de administração global da plataforma existem no produto comercial e não são representados aqui.
