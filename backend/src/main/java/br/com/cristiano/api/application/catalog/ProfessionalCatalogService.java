/*
 * ADAPTADO PARA FINS ACADÊMICOS (ver backend/README.md).
 *
 * Baseado em: br.com.cristiano.api.application.catalog.ProfessionalCatalogService (método findAvailableSlots).
 * Mantido o algoritmo de disponibilidade: a partir da jornada e do intervalo do profissional, geram-se
 * os horários candidatos e descartam-se os que não comportam a duração total dos serviços, os que
 * conflitam com bloqueios (mesma regra da criação, ScheduleBlockRules) e os que se sobrepõem a
 * agendamentos não cancelados.
 *
 * Esta classe NÃO é equivalente à implementação integral. Omitidos: listagens do catálogo, imagens,
 * mapeadores de resposta e a política de janela de agendamento do produto. Aqui o único critério de
 * data/horário é não oferecer horários que já passaram (isPastSlot).
 */
package br.com.cristiano.api.application.catalog;

import java.time.Clock;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import br.com.cristiano.api.application.appointment.ScheduleBlockRules;
import br.com.cristiano.api.application.appointment.dto.AvailableSlotResponseDTO;
import br.com.cristiano.api.domain.entity.Agendamento;
import br.com.cristiano.api.domain.entity.BloqueioAgendaProfissional;
import br.com.cristiano.api.domain.entity.Profissional;
import br.com.cristiano.api.domain.entity.Servico;
import br.com.cristiano.api.domain.enums.StatusAgendamento;
import br.com.cristiano.api.domain.enums.TipoBloqueioAgenda;
import br.com.cristiano.api.infra.repository.AgendamentoRepository;
import br.com.cristiano.api.infra.repository.BloqueioAgendaProfissionalRepository;
import br.com.cristiano.api.infra.repository.ProfissionalDiaTrabalhoRepository;
import br.com.cristiano.api.infra.repository.ProfissionalRepository;
import br.com.cristiano.api.infra.repository.ProfissionalServicoRepository;
import br.com.cristiano.api.infra.repository.ServicoRepository;

@Service
public class ProfessionalCatalogService {

	private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("HH:mm");
	private static final int MAX_GENERATED_SLOTS = 2000;
	private static final Logger log = LoggerFactory.getLogger(ProfessionalCatalogService.class);

	private final ProfissionalRepository profissionalRepository;
	private final ProfissionalDiaTrabalhoRepository profissionalDiaTrabalhoRepository;
	private final BloqueioAgendaProfissionalRepository bloqueioAgendaProfissionalRepository;
	private final AgendamentoRepository agendamentoRepository;
	private final ServicoRepository servicoRepository;
	private final ProfissionalServicoRepository profissionalServicoRepository;
	private final Clock clock;

	public ProfessionalCatalogService(
			ProfissionalRepository profissionalRepository,
			ProfissionalDiaTrabalhoRepository profissionalDiaTrabalhoRepository,
			BloqueioAgendaProfissionalRepository bloqueioAgendaProfissionalRepository,
			AgendamentoRepository agendamentoRepository,
			ServicoRepository servicoRepository,
			ProfissionalServicoRepository profissionalServicoRepository,
			Clock clock) {
		this.profissionalRepository = profissionalRepository;
		this.profissionalDiaTrabalhoRepository = profissionalDiaTrabalhoRepository;
		this.bloqueioAgendaProfissionalRepository = bloqueioAgendaProfissionalRepository;
		this.agendamentoRepository = agendamentoRepository;
		this.servicoRepository = servicoRepository;
		this.profissionalServicoRepository = profissionalServicoRepository;
		this.clock = clock;
	}

	@Transactional(readOnly = true)
	public List<AvailableSlotResponseDTO> findAvailableSlots(Long professionalId, LocalDate date, List<Long> serviceIds) {
		Profissional profissional = getActiveProfessional(professionalId);
		List<AvailableSlotResponseDTO> slots = new ArrayList<>();
		int durationTotal = resolveDurationTotal(professionalId, serviceIds, profissional.getIntervaloAgendamentoMin());

		if (date.isBefore(LocalDate.now(clock))) {
			return slots;
		}
		if (profissional.getHoraInicio() == null || profissional.getHoraFim() == null || profissional.getIntervaloAgendamentoMin() == null) {
			log.warn("available-slots:invalid-config | professionalId={}", professionalId);
			return slots;
		}
		if (!profissional.getHoraFim().isAfter(profissional.getHoraInicio())) {
			log.warn("available-slots:invalid-range | professionalId={}", professionalId);
			return slots;
		}
		if (profissional.getIntervaloAgendamentoMin() <= 0) {
			log.error("available-slots:invalid-interval | professionalId={} | intervalMin={}",
					professionalId, profissional.getIntervaloAgendamentoMin());
			return slots;
		}
		if (!profissionalDiaTrabalhoRepository.existsByProfissionalIdAndDiaSemana(professionalId, toFrontWeekday(date.getDayOfWeek()))) {
			return slots;
		}

		List<BloqueioAgendaProfissional> bloqueios = bloqueioAgendaProfissionalRepository
				.findByProfissionalIdAndDataBloqueioAndAtivoTrue(professionalId, date);
		boolean diaInteiroBloqueado = bloqueios.stream()
				.anyMatch(bloqueio -> bloqueio.getTipoBloqueio() == TipoBloqueioAgenda.DIA);
		if (diaInteiroBloqueado) {
			return slots;
		}

		List<Agendamento> agendamentos = agendamentoRepository
				.findByProfissionalIdAndDataAgendamentoAndStatusNot(professionalId, date, StatusAgendamento.CANCELADO);

		LocalTime atual = profissional.getHoraInicio();
		int generated = 0;
		while (!atual.plusMinutes(durationTotal).isAfter(profissional.getHoraFim())) {
			if (generated >= MAX_GENERATED_SLOTS) {
				log.warn("available-slots:guard-stop | professionalId={} | generated={}", professionalId, generated);
				break;
			}
			if (!isPastSlot(date, atual) && isAvailable(atual, durationTotal, bloqueios, agendamentos)) {
				AvailableSlotResponseDTO dto = new AvailableSlotResponseDTO();
				dto.setDate(date.toString());
				dto.setTime(atual.format(TIME_FORMATTER));
				slots.add(dto);
			}
			generated++;
			atual = atual.plusMinutes(profissional.getIntervaloAgendamentoMin());
		}
		return slots;
	}

	/** [Simplificado] No produto, esta decisão pertence à política de janela de agendamento. */
	private boolean isPastSlot(LocalDate date, LocalTime time) {
		return LocalDateTime.of(date, time).isBefore(LocalDateTime.now(clock));
	}

	private boolean isAvailable(LocalTime slot, int durationMin, List<BloqueioAgendaProfissional> bloqueios, List<Agendamento> agendamentos) {
		LocalTime end = slot.plusMinutes(durationMin);
		// Mesma regra da criação (ScheduleBlockRules), considerando o intervalo COMPLETO do atendimento [slot, end).
		for (BloqueioAgendaProfissional bloqueio : bloqueios) {
			if (ScheduleBlockRules.check(bloqueio, slot, end) != ScheduleBlockRules.Conflict.NONE) {
				return false;
			}
		}
		for (Agendamento agendamento : agendamentos) {
			if (agendamento.getStatus() == StatusAgendamento.CANCELADO) {
				continue;
			}
			if (ScheduleBlockRules.overlaps(slot, end, agendamento.getHoraInicio(), agendamento.getHoraFim())) {
				return false;
			}
		}
		return true;
	}

	private int resolveDurationTotal(Long professionalId, List<Long> serviceIds, Integer defaultInterval) {
		if (serviceIds == null || serviceIds.isEmpty()) {
			return defaultInterval == null || defaultInterval <= 0 ? 30 : defaultInterval;
		}
		List<Servico> services = new ArrayList<>();
		for (Long serviceId : serviceIds) {
			Servico service = servicoRepository.findByIdAndAtivoTrue(serviceId)
					.orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Servico invalido para disponibilidade: " + serviceId));
			if (!profissionalServicoRepository.existsByProfissionalIdAndServicoId(professionalId, serviceId)) {
				throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Profissional nao atende o servico " + service.getNome() + ".");
			}
			services.add(service);
		}
		return services.stream().mapToInt(Servico::getDuracaoMinutos).sum();
	}

	private Profissional getActiveProfessional(Long id) {
		return profissionalRepository.findByIdAndAtivoTrue(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Profissional não encontrado."));
	}

	private int toFrontWeekday(DayOfWeek dayOfWeek) {
		return dayOfWeek == DayOfWeek.SUNDAY ? 0 : dayOfWeek.getValue();
	}
}
