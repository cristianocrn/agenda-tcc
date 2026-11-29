/*
 * ADAPTADO PARA FINS ACADÊMICOS (ver backend/README.md).
 * Baseado em: br.com.cristiano.api.domain.enums.StatusAgendamento.
 * Removidos os estados ligados a recursos comerciais não incluídos neste repositório
 * (sinal antecipado, confirmação automática e recebimento em caixa) e o estado legado.
 * Não é equivalente à enumeração integral do produto comercial.
 */
package br.com.cristiano.api.domain.enums;

public enum StatusAgendamento {

    AGENDADO,
    CONFIRMADO,
    CANCELADO,
    CONCLUIDO,
    NAO_COMPARECEU
}
