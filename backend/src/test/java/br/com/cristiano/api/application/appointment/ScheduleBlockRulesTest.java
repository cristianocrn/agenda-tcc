/*
 * TESTE ESCRITO PARA A VERSÃO ACADÊMICA (não é cópia nem adaptação de um teste do projeto comercial).
 * Documenta o comportamento da regra ScheduleBlockRules, que é copiada sem alterações neste repositório.
 */
package br.com.cristiano.api.application.appointment;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalTime;

import org.junit.jupiter.api.Test;

import br.com.cristiano.api.application.appointment.ScheduleBlockRules.Conflict;
import br.com.cristiano.api.domain.entity.BloqueioAgendaProfissional;
import br.com.cristiano.api.domain.enums.TipoBloqueioAgenda;

class ScheduleBlockRulesTest {

	private static BloqueioAgendaProfissional bloqueio(TipoBloqueioAgenda tipo, LocalTime inicio, LocalTime fim) {
		BloqueioAgendaProfissional bloqueio = new BloqueioAgendaProfissional();
		bloqueio.setTipoBloqueio(tipo);
		bloqueio.setHoraInicio(inicio);
		bloqueio.setHoraFim(fim);
		return bloqueio;
	}

	@Test
	void bloqueioDeDiaConflitaComQualquerHorario() {
		var bloqueio = bloqueio(TipoBloqueioAgenda.DIA, null, null);
		assertEquals(Conflict.FULL_DAY, ScheduleBlockRules.check(bloqueio, LocalTime.of(9, 0), LocalTime.of(9, 30)));
	}

	@Test
	void bloqueioDeSlotConflitaQuandoOAtendimentoCobreOInstante() {
		var bloqueio = bloqueio(TipoBloqueioAgenda.SLOT, LocalTime.of(10, 0), null);
		assertEquals(Conflict.SLOT_START, ScheduleBlockRules.check(bloqueio, LocalTime.of(9, 30), LocalTime.of(10, 30)));
		assertEquals(Conflict.SLOT_START, ScheduleBlockRules.check(bloqueio, LocalTime.of(10, 0), LocalTime.of(10, 30)));
	}

	@Test
	void bloqueioDeSlotNaoConflitaQuandoOAtendimentoTerminaNoInstanteOuComecaDepois() {
		var bloqueio = bloqueio(TipoBloqueioAgenda.SLOT, LocalTime.of(10, 0), null);
		assertEquals(Conflict.NONE, ScheduleBlockRules.check(bloqueio, LocalTime.of(9, 30), LocalTime.of(10, 0)));
		assertEquals(Conflict.NONE, ScheduleBlockRules.check(bloqueio, LocalTime.of(10, 15), LocalTime.of(10, 45)));
	}

	@Test
	void bloqueioDeIntervaloConflitaApenasComSobreposicao() {
		var bloqueio = bloqueio(TipoBloqueioAgenda.INTERVALO, LocalTime.of(12, 0), LocalTime.of(13, 0));
		assertEquals(Conflict.INTERVAL, ScheduleBlockRules.check(bloqueio, LocalTime.of(11, 45), LocalTime.of(12, 15)));
		assertEquals(Conflict.NONE, ScheduleBlockRules.check(bloqueio, LocalTime.of(11, 0), LocalTime.of(12, 0)));
		assertEquals(Conflict.NONE, ScheduleBlockRules.check(bloqueio, LocalTime.of(13, 0), LocalTime.of(13, 30)));
	}

	@Test
	void bloqueioMalFormadoNaoBloqueiaNada() {
		assertEquals(Conflict.NONE, ScheduleBlockRules.check(
				bloqueio(TipoBloqueioAgenda.INTERVALO, null, null), LocalTime.of(9, 0), LocalTime.of(10, 0)));
		assertEquals(Conflict.NONE, ScheduleBlockRules.check(
				bloqueio(TipoBloqueioAgenda.SLOT, null, null), LocalTime.of(9, 0), LocalTime.of(10, 0)));
	}

	@Test
	void sobreposicaoTrataIntervalosComoFechadosNoInicioEAbertosNoFim() {
		assertTrue(ScheduleBlockRules.overlaps(LocalTime.of(9, 0), LocalTime.of(10, 0), LocalTime.of(9, 30), LocalTime.of(10, 30)));
		assertFalse(ScheduleBlockRules.overlaps(LocalTime.of(9, 0), LocalTime.of(10, 0), LocalTime.of(10, 0), LocalTime.of(11, 0)));
	}
}
