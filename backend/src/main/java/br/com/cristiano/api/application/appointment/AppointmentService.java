/*
 * ADAPTADO PARA FINS ACADÊMICOS (ver backend/README.md).
 *
 * Baseado em: br.com.cristiano.api.application.appointment.AppointmentService.
 * Esta classe NÃO é equivalente à implementação integral do produto comercial. Foram mantidas, com a
 * mesma lógica e as mesmas mensagens, as regras centrais de validação do agendamento (serviço ativo,
 * profissional na unidade e nos serviços, dia e horário de trabalho, bloqueios de agenda, conflito de
 * horário, cálculo de duração e preço) e a máquina de estados simplificada.
 *
 * Omitido nesta versão (descrito de forma conceitual em documentacao/15-diferenciais-tecnicos.md):
 *   - serialização das operações por profissional (controle de concorrência) e transação dedicada;
 *   - janela de agendamento e política de antecedência;
 *   - identificação do usuário autenticado, perfis e permissões (aqui o cliente é informado no pedido);
 *   - isolamento de dados entre estabelecimentos;
 *   - sinal, pagamentos, planos de cliente, confirmações, notificações e registro de auditoria.
 *
 * Simplificações próprias desta versão: os itens de serviço são gravados em cascata junto ao
 * agendamento; o prazo de alteração (CHANGE_LIMIT_MINUTES) é um valor fixo ilustrativo.
 */
package br.com.cristiano.api.application.appointment;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import br.com.cristiano.api.application.appointment.dto.AppointmentRequestDTO;
import br.com.cristiano.api.application.appointment.dto.AppointmentResponseDTO;
import br.com.cristiano.api.application.appointment.dto.UpdateAppointmentStatusRequest;
import br.com.cristiano.api.domain.entity.Agendamento;
import br.com.cristiano.api.domain.entity.AgendamentoServico;
import br.com.cristiano.api.domain.entity.Cliente;
import br.com.cristiano.api.domain.entity.Profissional;
import br.com.cristiano.api.domain.entity.Servico;
import br.com.cristiano.api.domain.entity.Unidade;
import br.com.cristiano.api.domain.enums.StatusAgendamento;
import br.com.cristiano.api.infra.repository.AgendamentoRepository;
import br.com.cristiano.api.infra.repository.BloqueioAgendaProfissionalRepository;
import br.com.cristiano.api.infra.repository.ClienteRepository;
import br.com.cristiano.api.infra.repository.ProfissionalDiaTrabalhoRepository;
import br.com.cristiano.api.infra.repository.ProfissionalRepository;
import br.com.cristiano.api.infra.repository.ProfissionalServicoRepository;
import br.com.cristiano.api.infra.repository.ProfissionalUnidadeRepository;
import br.com.cristiano.api.infra.repository.ServicoRepository;
import br.com.cristiano.api.infra.repository.UnidadeRepository;

@Service
public class AppointmentService {

	private static final Logger log = LoggerFactory.getLogger(AppointmentService.class);
	private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("HH:mm");

	/** Valor ilustrativo. No produto comercial o prazo é configurável por estabelecimento. */
	static final int CHANGE_LIMIT_MINUTES = 120;

	/** Transições manuais permitidas. Estados finais (CANCELADO, CONCLUIDO, NAO_COMPARECEU) não saem do lugar. */
	private static final Map<StatusAgendamento, Set<StatusAgendamento>> ALLOWED_TRANSITIONS = Map.of(
			StatusAgendamento.AGENDADO, Set.of(StatusAgendamento.CONFIRMADO, StatusAgendamento.CONCLUIDO,
					StatusAgendamento.NAO_COMPARECEU, StatusAgendamento.CANCELADO),
			StatusAgendamento.CONFIRMADO, Set.of(StatusAgendamento.CONCLUIDO,
					StatusAgendamento.NAO_COMPARECEU, StatusAgendamento.CANCELADO));

	private final AgendamentoRepository agendamentoRepository;
	private final ClienteRepository clienteRepository;
	private final UnidadeRepository unidadeRepository;
	private final ProfissionalRepository profissionalRepository;
	private final ServicoRepository servicoRepository;
	private final ProfissionalServicoRepository profissionalServicoRepository;
	private final ProfissionalUnidadeRepository profissionalUnidadeRepository;
	private final ProfissionalDiaTrabalhoRepository profissionalDiaTrabalhoRepository;
	private final BloqueioAgendaProfissionalRepository bloqueioAgendaProfissionalRepository;
	private final Clock clock;

	public AppointmentService(
			AgendamentoRepository agendamentoRepository,
			ClienteRepository clienteRepository,
			UnidadeRepository unidadeRepository,
			ProfissionalRepository profissionalRepository,
			ServicoRepository servicoRepository,
			ProfissionalServicoRepository profissionalServicoRepository,
			ProfissionalUnidadeRepository profissionalUnidadeRepository,
			ProfissionalDiaTrabalhoRepository profissionalDiaTrabalhoRepository,
			BloqueioAgendaProfissionalRepository bloqueioAgendaProfissionalRepository,
			Clock clock) {
		this.agendamentoRepository = agendamentoRepository;
		this.clienteRepository = clienteRepository;
		this.unidadeRepository = unidadeRepository;
		this.profissionalRepository = profissionalRepository;
		this.servicoRepository = servicoRepository;
		this.profissionalServicoRepository = profissionalServicoRepository;
		this.profissionalUnidadeRepository = profissionalUnidadeRepository;
		this.profissionalDiaTrabalhoRepository = profissionalDiaTrabalhoRepository;
		this.bloqueioAgendaProfissionalRepository = bloqueioAgendaProfissionalRepository;
		this.clock = clock;
	}

	@Transactional(isolation = Isolation.READ_COMMITTED)
	public AppointmentResponseDTO create(AppointmentRequestDTO request) {
		validateRequest(request);
		// [Omitido] janela de agendamento e serialização por profissional (ver cabeçalho da classe).

		Cliente cliente = clienteRepository.findById(request.getCustomerId())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cliente não encontrado."));
		Unidade unidade = unidadeRepository.findById(request.getUnitId())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Unidade não encontrada."));
		Profissional profissional = profissionalRepository.findByIdAndAtivoTrue(request.getProfessionalId())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Profissional não encontrado."));
		List<Servico> servicos = loadServices(request.getServiceIds());

		validateProfessionalInUnit(profissional.getId(), unidade.getId());
		validateProfessionalServices(profissional.getId(), servicos);
		validateWorkingDay(profissional.getId(), request.getDate());

		LocalTime endTime = calculateEndTime(request.getStartTime(), servicos);
		validateWorkingHours(profissional, request.getStartTime(), endTime);
		validateBlocks(profissional.getId(), request.getDate(), request.getStartTime(), endTime);
		validateConflicts(profissional.getId(), request.getDate(), request.getStartTime(), endTime, null);

		Agendamento agendamento = new Agendamento();
		agendamento.setCliente(cliente);
		agendamento.setUnidade(unidade);
		agendamento.setProfissional(profissional);
		agendamento.setDataAgendamento(request.getDate());
		agendamento.setHoraInicio(request.getStartTime());
		agendamento.setHoraFim(endTime);
		agendamento.setStatus(StatusAgendamento.AGENDADO);
		agendamento.setValorTotal(sumPrice(servicos));
		agendamento.setObservacao(request.getObservation());
		agendamento.setAgendamentoServicos(createAppointmentServiceItems(agendamento, servicos));

		Agendamento saved = agendamentoRepository.save(agendamento);
		log.info("Appointment:created | appointmentId={} | totalServices={} | totalDurationMin={}",
				saved.getId(), servicos.size(), sumDuration(servicos));
		return toResponse(saved);
	}

	@Transactional(readOnly = true)
	public AppointmentResponseDTO findById(Long id) {
		return toResponse(getAppointment(id));
	}

	/** [Adaptado] No produto, o histórico é do usuário autenticado; aqui o cliente é informado. */
	@Transactional(readOnly = true)
	public List<AppointmentResponseDTO> historyByCustomer(Long customerId) {
		return agendamentoRepository.findByClienteIdOrderByDataAgendamentoDescHoraInicioDesc(customerId).stream()
				.map(this::toResponse)
				.toList();
	}

	@Transactional
	public AppointmentResponseDTO cancel(Long id) {
		Agendamento agendamento = getAppointment(id);
		// [Omitido] verificação de titularidade e de perfil (ver documentacao/11-seguranca.md).
		validateChangeWindow(agendamento);
		agendamento.setStatus(StatusAgendamento.CANCELADO);
		return toResponse(agendamentoRepository.save(agendamento));
	}

	@Transactional(isolation = Isolation.READ_COMMITTED)
	public AppointmentResponseDTO updateStatus(Long id, UpdateAppointmentStatusRequest request) {
		Agendamento agendamento = getAppointment(id);
		StatusAgendamento target = parseTargetStatus(request);
		validateStatusTransition(agendamento.getStatus(), target);
		agendamento.setStatus(target);
		return toResponse(agendamentoRepository.save(agendamento));
	}

	private void validateRequest(AppointmentRequestDTO request) {
		if (request.getCustomerId() == null || request.getUnitId() == null || request.getProfessionalId() == null
				|| request.getDate() == null || request.getStartTime() == null
				|| request.getServiceIds() == null || request.getServiceIds().isEmpty()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Dados do agendamento incompletos.");
		}
		Set<Long> unique = new LinkedHashSet<>(request.getServiceIds());
		if (unique.size() != request.getServiceIds().size()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "serviceIds nao pode conter servicos duplicados.");
		}
	}

	private List<Servico> loadServices(List<Long> serviceIds) {
		List<Servico> servicos = new ArrayList<>();
		for (Long serviceId : serviceIds) {
			Servico servico = servicoRepository.findByIdAndAtivoTrue(serviceId)
					.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Serviço não encontrado: " + serviceId));
			servicos.add(servico);
		}
		return servicos;
	}

	private void validateProfessionalInUnit(Long professionalId, Long unitId) {
		if (!profissionalUnidadeRepository.existsByProfissionalIdAndUnidadeId(professionalId, unitId)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Profissional não atende nesta unidade.");
		}
	}

	private void validateProfessionalServices(Long professionalId, List<Servico> servicos) {
		for (Servico servico : servicos) {
			if (!profissionalServicoRepository.existsByProfissionalIdAndServicoId(professionalId, servico.getId())) {
				throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Profissional não atende o serviço " + servico.getNome() + ".");
			}
		}
	}

	private void validateWorkingDay(Long professionalId, LocalDate date) {
		int diaSemana = date.getDayOfWeek() == DayOfWeek.SUNDAY ? 0 : date.getDayOfWeek().getValue();
		if (!profissionalDiaTrabalhoRepository.existsByProfissionalIdAndDiaSemana(professionalId, diaSemana)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Profissional não atende neste dia.");
		}
	}

	private void validateWorkingHours(Profissional profissional, LocalTime startTime, LocalTime endTime) {
		if (profissional.getHoraInicio() == null || profissional.getHoraFim() == null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Profissional sem horário de trabalho configurado.");
		}
		if (startTime.isBefore(profissional.getHoraInicio()) || endTime.isAfter(profissional.getHoraFim())) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Horário fora da jornada do profissional.");
		}
	}

	private void validateBlocks(Long professionalId, LocalDate date, LocalTime startTime, LocalTime endTime) {
		var bloqueios = bloqueioAgendaProfissionalRepository.findByProfissionalIdAndDataBloqueioAndAtivoTrue(professionalId, date);
		// Regra única compartilhada com a disponibilidade (ScheduleBlockRules): o que é oferecido é exatamente o que é aceito.
		for (var bloqueio : bloqueios) {
			switch (ScheduleBlockRules.check(bloqueio, startTime, endTime)) {
				case FULL_DAY -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Profissional bloqueado para esta data.");
				case SLOT_START -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Horário inicial bloqueado.");
				case INTERVAL -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Horário conflita com bloqueio do profissional.");
				case NONE -> { }
			}
		}
	}

	private void validateConflicts(Long professionalId, LocalDate date, LocalTime startTime, LocalTime endTime, Long currentAppointmentId) {
		var agendamentos = agendamentoRepository.findByProfissionalIdAndDataAgendamento(professionalId, date);
		for (Agendamento agendamento : agendamentos) {
			if (StatusAgendamento.CANCELADO.equals(agendamento.getStatus())) {
				continue;
			}
			if (currentAppointmentId != null && currentAppointmentId.equals(agendamento.getId())) {
				continue;
			}
			if (ScheduleBlockRules.overlaps(startTime, endTime, agendamento.getHoraInicio(), agendamento.getHoraFim())) {
				throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Já existe agendamento neste horário.");
			}
		}
	}

	private LocalTime calculateEndTime(LocalTime startTime, List<Servico> servicos) {
		return startTime.plusMinutes(sumDuration(servicos));
	}

	private int sumDuration(List<Servico> servicos) {
		return servicos.stream().mapToInt(Servico::getDuracaoMinutos).sum();
	}

	private BigDecimal sumPrice(List<Servico> servicos) {
		return servicos.stream()
				.map(Servico::getPreco)
				.reduce(BigDecimal.ZERO, BigDecimal::add);
	}

	private List<AgendamentoServico> createAppointmentServiceItems(Agendamento agendamento, List<Servico> servicos) {
		List<AgendamentoServico> itens = new ArrayList<>();
		for (Servico servico : servicos) {
			AgendamentoServico item = new AgendamentoServico();
			item.setAgendamento(agendamento);
			item.setServico(servico);
			// O item guarda o preço e a duração vigentes na contratação, preservando o histórico.
			item.setPreco(servico.getPreco());
			item.setDuracaoMinutos(servico.getDuracaoMinutos());
			itens.add(item);
		}
		return itens;
	}

	private void validateChangeWindow(Agendamento agendamento) {
		LocalDateTime appointmentStart = LocalDateTime.of(agendamento.getDataAgendamento(), agendamento.getHoraInicio());
		LocalDateTime limit = appointmentStart.minusMinutes(CHANGE_LIMIT_MINUTES);
		if (LocalDateTime.now(clock).isAfter(limit)) {
			throw new ResponseStatusException(HttpStatus.CONFLICT,
					"Este agendamento nao pode mais ser alterado. O prazo para edicao, cancelamento ou remarcacao ja expirou.");
		}
	}

	private StatusAgendamento parseTargetStatus(UpdateAppointmentStatusRequest request) {
		if (request == null || request.getStatus() == null || request.getStatus().isBlank()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "status e obrigatorio.");
		}
		try {
			return StatusAgendamento.valueOf(request.getStatus().trim().toUpperCase(Locale.ROOT));
		} catch (IllegalArgumentException ex) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "status invalido.");
		}
	}

	private void validateStatusTransition(StatusAgendamento current, StatusAgendamento target) {
		if (current == target) {
			return;
		}
		if (ALLOWED_TRANSITIONS.getOrDefault(current, Set.of()).contains(target)) {
			return;
		}
		throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
				"Transicao de status invalida: " + current + " -> " + target + ".");
	}

	private Agendamento getAppointment(Long id) {
		return agendamentoRepository.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Agendamento não encontrado."));
	}

	private AppointmentResponseDTO toResponse(Agendamento agendamento) {
		AppointmentResponseDTO dto = new AppointmentResponseDTO();
		dto.setId(agendamento.getId());
		dto.setUnitId(agendamento.getUnidade().getId());
		dto.setProfessionalId(agendamento.getProfissional().getId());
		dto.setProfessionalName(agendamento.getProfissional().getNome());
		dto.setDate(agendamento.getDataAgendamento().toString());
		dto.setStartTime(agendamento.getHoraInicio().format(TIME_FORMATTER));
		dto.setEndTime(agendamento.getHoraFim().format(TIME_FORMATTER));
		dto.setStatus(agendamento.getStatus().name());
		dto.setTotalPrice(agendamento.getValorTotal());
		int totalDuration = 0;
		for (AgendamentoServico item : agendamento.getAgendamentoServicos()) {
			dto.getServices().add(new AppointmentResponseDTO.ServiceItem(
					item.getServico().getId(), item.getServico().getNome(), item.getPreco(), item.getDuracaoMinutos()));
			totalDuration += item.getDuracaoMinutos();
		}
		dto.setTotalDurationMin(totalDuration);
		return dto;
	}
}
