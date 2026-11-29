package br.com.cristiano.api.application.appointment;

import java.time.LocalTime;

import br.com.cristiano.api.domain.entity.BloqueioAgendaProfissional;
import br.com.cristiano.api.domain.enums.TipoBloqueioAgenda;

/**
 * Regra UNICA de conflito entre um atendimento [start, end) e um bloqueio de agenda do profissional.
 * Usada pela criacao/remarcacao (AppointmentService) e pela disponibilidade (ProfessionalCatalogService): o que a API oferece
 * e exatamente o que ela aceita, considerando o intervalo COMPLETO do atendimento e nao apenas o horario inicial.
 *
 * <ul>
 * <li>DIA: o dia inteiro esta bloqueado.</li>
 * <li>SLOT: bloqueia o instante {@code horaInicio}; qualquer atendimento que o cubra (start &lt;= horaInicio &lt; end) conflita.
 *     Um atendimento que TERMINA exatamente em horaInicio, ou que comeca depois dele, nao conflita.</li>
 * <li>INTERVALO: conflita quando ha sobreposicao com [horaInicio, horaFim).</li>
 * </ul>
 * Bloqueio mal formado (INTERVALO/SLOT sem horarios) nao bloqueia nada (nunca lanca excecao).
 */
public final class ScheduleBlockRules {

    public enum Conflict { NONE, FULL_DAY, SLOT_START, INTERVAL }

    private ScheduleBlockRules() { }

    public static Conflict check(BloqueioAgendaProfissional block, LocalTime start, LocalTime end) {
        TipoBloqueioAgenda type = block.getTipoBloqueio();
        if (type == TipoBloqueioAgenda.DIA) {
            return Conflict.FULL_DAY;
        }
        if (type == TipoBloqueioAgenda.SLOT && block.getHoraInicio() != null
                && !start.isAfter(block.getHoraInicio()) && end.isAfter(block.getHoraInicio())) {
            return Conflict.SLOT_START;
        }
        if (type == TipoBloqueioAgenda.INTERVALO && block.getHoraInicio() != null && block.getHoraFim() != null
                && overlaps(start, end, block.getHoraInicio(), block.getHoraFim())) {
            return Conflict.INTERVAL;
        }
        return Conflict.NONE;
    }

    public static boolean overlaps(LocalTime startA, LocalTime endA, LocalTime startB, LocalTime endB) {
        return startA.isBefore(endB) && endA.isAfter(startB);
    }
}
