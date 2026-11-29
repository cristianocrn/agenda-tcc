/*
 * TESTES ADAPTADOS PARA FINS ACADÊMICOS (ver backend/README.md e documentacao/12-testes.md).
 *
 * Seis cenários derivam de testes do projeto comercial (AppointmentServiceTest):
 *   - createDeveCalcularHorarioFinalEValorTotal        <- createDeveCalcularHorarioFinalValorTotalESalvarConfirmado
 *   - createDeveRecusarProfissionalForaDaUnidade        <- createDeveLancarExcecaoQuandoProfissionalNaoAtendeNaUnidade
 *   - cancelDeveBloquearForaDoPrazo                     <- cancelDeveBloquearUsuarioComumForaDoPrazo
 *   - cancelDevePermitirDentroDoPrazo                   <- cancelUsuarioComumDentroDoPrazoPodeCancelar
 *   - updateStatusDevePermitirConcluirQuandoConfirmado  <- updateStatusDevePermitirConcluirQuandoStatusAtualForConfirmado
 *   - updateStatusDeveBloquearAlteracaoDeEstadoFinal    <- updateStatusDeveBloquearAlteracaoQuandoStatusAtualForFinal
 * Foram reescritos para o serviço simplificado desta versão (outras dependências, relógio injetado,
 * cliente informado no pedido, sem perfis de usuário).
 *
 * Dois cenários foram ESCRITOS PARA A VERSÃO ACADÊMICA, sem teste de mesmo nome no projeto comercial:
 *   - createDeveRecusarHorarioQueSobrepoeAgendamentoExistente
 *   - createDeveIgnorarAgendamentoCanceladoNoConflito
 */
package br.com.cristiano.api.application.appointment;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import br.com.cristiano.api.application.appointment.dto.AppointmentRequestDTO;
import br.com.cristiano.api.application.appointment.dto.AppointmentResponseDTO;
import br.com.cristiano.api.application.appointment.dto.UpdateAppointmentStatusRequest;
import br.com.cristiano.api.domain.entity.Agendamento;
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

@ExtendWith(MockitoExtension.class)
class AppointmentServiceTest {

	private static final ZoneId ZONE = ZoneId.of("America/Sao_Paulo");
	/** Terça-feira, 10/03/2026, 10:00. */
	private static final Clock CLOCK = Clock.fixed(Instant.parse("2026-03-10T13:00:00Z"), ZONE);

	@Mock private AgendamentoRepository agendamentoRepository;
	@Mock private ClienteRepository clienteRepository;
	@Mock private UnidadeRepository unidadeRepository;
	@Mock private ProfissionalRepository profissionalRepository;
	@Mock private ServicoRepository servicoRepository;
	@Mock private ProfissionalServicoRepository profissionalServicoRepository;
	@Mock private ProfissionalUnidadeRepository profissionalUnidadeRepository;
	@Mock private ProfissionalDiaTrabalhoRepository profissionalDiaTrabalhoRepository;
	@Mock private BloqueioAgendaProfissionalRepository bloqueioAgendaProfissionalRepository;

	private AppointmentService appointmentService;
	private AppointmentRequestDTO request;
	private Cliente cliente;
	private Unidade unidade;
	private Profissional profissional;
	private Servico corte;
	private Servico barba;

	@BeforeEach
	void setUp() {
		appointmentService = new AppointmentService(agendamentoRepository, clienteRepository, unidadeRepository,
				profissionalRepository, servicoRepository, profissionalServicoRepository, profissionalUnidadeRepository,
				profissionalDiaTrabalhoRepository, bloqueioAgendaProfissionalRepository, CLOCK);

		request = new AppointmentRequestDTO();
		request.setCustomerId(5L);
		request.setUnitId(1L);
		request.setProfessionalId(2L);
		request.setServiceIds(List.of(10L, 11L));
		request.setDate(LocalDate.of(2026, 3, 16)); // segunda-feira
		request.setStartTime(LocalTime.of(9, 0));
		request.setObservation("Observação de teste");

		cliente = new Cliente();
		cliente.setId(5L);
		cliente.setNome("Cliente Teste");

		unidade = new Unidade();
		unidade.setId(1L);
		unidade.setNome("Unidade Centro");

		profissional = new Profissional();
		profissional.setId(2L);
		profissional.setNome("Profissional Teste");
		profissional.setHoraInicio(LocalTime.of(9, 0));
		profissional.setHoraFim(LocalTime.of(18, 0));
		profissional.setIntervaloAgendamentoMin(15);
		profissional.setAtivo(Boolean.TRUE);

		corte = servico(10L, "Corte", 30, "50.00");
		barba = servico(11L, "Barba", 45, "30.00");
	}

	@Test
	void createDeveCalcularHorarioFinalEValorTotal() {
		stubValidScenario();
		when(agendamentoRepository.save(any(Agendamento.class))).thenAnswer(invocation -> {
			Agendamento agendamento = invocation.getArgument(0);
			agendamento.setId(99L);
			return agendamento;
		});

		AppointmentResponseDTO result = appointmentService.create(request);

		ArgumentCaptor<Agendamento> captor = ArgumentCaptor.forClass(Agendamento.class);
		verify(agendamentoRepository).save(captor.capture());
		Agendamento saved = captor.getValue();

		assertEquals(StatusAgendamento.AGENDADO, saved.getStatus());
		assertEquals(new BigDecimal("80.00"), saved.getValorTotal());
		assertEquals(LocalTime.of(10, 15), saved.getHoraFim());
		assertEquals(5L, saved.getCliente().getId());
		assertEquals(2, saved.getAgendamentoServicos().size());
		assertEquals(99L, result.getId());
		assertEquals(75, result.getTotalDurationMin());
		assertEquals("10:15", result.getEndTime());
	}

	@Test
	void createDeveRecusarProfissionalForaDaUnidade() {
		when(clienteRepository.findById(5L)).thenReturn(Optional.of(cliente));
		when(unidadeRepository.findById(1L)).thenReturn(Optional.of(unidade));
		when(profissionalRepository.findByIdAndAtivoTrue(2L)).thenReturn(Optional.of(profissional));
		when(servicoRepository.findByIdAndAtivoTrue(10L)).thenReturn(Optional.of(corte));
		when(servicoRepository.findByIdAndAtivoTrue(11L)).thenReturn(Optional.of(barba));
		when(profissionalUnidadeRepository.existsByProfissionalIdAndUnidadeId(2L, 1L)).thenReturn(false);

		ResponseStatusException exception = assertThrows(ResponseStatusException.class, () -> appointmentService.create(request));

		assertEquals(400, exception.getStatusCode().value());
		assertEquals("Profissional não atende nesta unidade.", exception.getReason());
		verify(agendamentoRepository, never()).save(any(Agendamento.class));
	}

	@Test
	void createDeveRecusarHorarioQueSobrepoeAgendamentoExistente() {
		stubValidScenario();
		Agendamento existente = new Agendamento();
		existente.setId(50L);
		existente.setStatus(StatusAgendamento.AGENDADO);
		existente.setHoraInicio(LocalTime.of(10, 0));
		existente.setHoraFim(LocalTime.of(11, 0));
		when(agendamentoRepository.findByProfissionalIdAndDataAgendamento(2L, request.getDate())).thenReturn(List.of(existente));

		ResponseStatusException exception = assertThrows(ResponseStatusException.class, () -> appointmentService.create(request));

		assertEquals(400, exception.getStatusCode().value());
		assertEquals("Já existe agendamento neste horário.", exception.getReason());
		verify(agendamentoRepository, never()).save(any(Agendamento.class));
	}

	@Test
	void createDeveIgnorarAgendamentoCanceladoNoConflito() {
		stubValidScenario();
		Agendamento cancelado = new Agendamento();
		cancelado.setId(51L);
		cancelado.setStatus(StatusAgendamento.CANCELADO);
		cancelado.setHoraInicio(LocalTime.of(9, 0));
		cancelado.setHoraFim(LocalTime.of(11, 0));
		when(agendamentoRepository.findByProfissionalIdAndDataAgendamento(2L, request.getDate())).thenReturn(List.of(cancelado));
		when(agendamentoRepository.save(any(Agendamento.class))).thenAnswer(invocation -> {
			Agendamento agendamento = invocation.getArgument(0);
			agendamento.setId(100L);
			return agendamento;
		});

		AppointmentResponseDTO result = appointmentService.create(request);

		assertEquals(100L, result.getId());
	}

	@Test
	void cancelDeveBloquearForaDoPrazo() {
		Agendamento existing = agendamentoEm(LocalDate.of(2020, 1, 1), LocalTime.of(10, 0));
		when(agendamentoRepository.findById(100L)).thenReturn(Optional.of(existing));

		ResponseStatusException exception = assertThrows(ResponseStatusException.class, () -> appointmentService.cancel(100L));

		assertEquals(409, exception.getStatusCode().value());
		verify(agendamentoRepository, never()).save(any(Agendamento.class));
	}

	@Test
	void cancelDevePermitirDentroDoPrazo() {
		Agendamento existing = agendamentoEm(LocalDate.of(2026, 3, 20), LocalTime.of(10, 0));
		when(agendamentoRepository.findById(100L)).thenReturn(Optional.of(existing));
		when(agendamentoRepository.save(any(Agendamento.class))).thenAnswer(invocation -> invocation.getArgument(0));

		AppointmentResponseDTO result = appointmentService.cancel(100L);

		assertEquals("CANCELADO", result.getStatus());
	}

	@Test
	void updateStatusDevePermitirConcluirQuandoConfirmado() {
		Agendamento existing = agendamentoEm(LocalDate.of(2026, 3, 20), LocalTime.of(10, 0));
		existing.setStatus(StatusAgendamento.CONFIRMADO);
		when(agendamentoRepository.findById(100L)).thenReturn(Optional.of(existing));
		when(agendamentoRepository.save(any(Agendamento.class))).thenAnswer(invocation -> invocation.getArgument(0));

		AppointmentResponseDTO result = appointmentService.updateStatus(100L, statusRequest("concluido"));

		assertEquals("CONCLUIDO", result.getStatus());
	}

	@Test
	void updateStatusDeveBloquearAlteracaoDeEstadoFinal() {
		Agendamento existing = agendamentoEm(LocalDate.of(2026, 3, 20), LocalTime.of(10, 0));
		existing.setStatus(StatusAgendamento.CANCELADO);
		when(agendamentoRepository.findById(100L)).thenReturn(Optional.of(existing));

		ResponseStatusException exception = assertThrows(ResponseStatusException.class,
				() -> appointmentService.updateStatus(100L, statusRequest("CONFIRMADO")));

		assertEquals(400, exception.getStatusCode().value());
		assertEquals("Transicao de status invalida: CANCELADO -> CONFIRMADO.", exception.getReason());
		verify(agendamentoRepository, never()).save(any(Agendamento.class));
	}

	private void stubValidScenario() {
		when(clienteRepository.findById(5L)).thenReturn(Optional.of(cliente));
		when(unidadeRepository.findById(1L)).thenReturn(Optional.of(unidade));
		when(profissionalRepository.findByIdAndAtivoTrue(2L)).thenReturn(Optional.of(profissional));
		when(servicoRepository.findByIdAndAtivoTrue(10L)).thenReturn(Optional.of(corte));
		when(servicoRepository.findByIdAndAtivoTrue(11L)).thenReturn(Optional.of(barba));
		when(profissionalUnidadeRepository.existsByProfissionalIdAndUnidadeId(2L, 1L)).thenReturn(true);
		when(profissionalServicoRepository.existsByProfissionalIdAndServicoId(2L, 10L)).thenReturn(true);
		when(profissionalServicoRepository.existsByProfissionalIdAndServicoId(2L, 11L)).thenReturn(true);
		when(profissionalDiaTrabalhoRepository.existsByProfissionalIdAndDiaSemana(2L, 1)).thenReturn(true);
		when(bloqueioAgendaProfissionalRepository.findByProfissionalIdAndDataBloqueioAndAtivoTrue(2L, request.getDate()))
				.thenReturn(List.of());
		when(agendamentoRepository.findByProfissionalIdAndDataAgendamento(2L, request.getDate())).thenReturn(List.of());
	}

	private Agendamento agendamentoEm(LocalDate data, LocalTime inicio) {
		Agendamento agendamento = new Agendamento();
		agendamento.setId(100L);
		agendamento.setCliente(cliente);
		agendamento.setUnidade(unidade);
		agendamento.setProfissional(profissional);
		agendamento.setDataAgendamento(data);
		agendamento.setHoraInicio(inicio);
		agendamento.setHoraFim(inicio.plusMinutes(30));
		agendamento.setStatus(StatusAgendamento.AGENDADO);
		agendamento.setValorTotal(new BigDecimal("50.00"));
		return agendamento;
	}

	private static UpdateAppointmentStatusRequest statusRequest(String status) {
		UpdateAppointmentStatusRequest statusRequest = new UpdateAppointmentStatusRequest();
		statusRequest.setStatus(status);
		return statusRequest;
	}

	private static Servico servico(Long id, String nome, int duracao, String preco) {
		Servico servico = new Servico();
		servico.setId(id);
		servico.setNome(nome);
		servico.setDuracaoMinutos(duracao);
		servico.setPreco(new BigDecimal(preco));
		servico.setAtivo(Boolean.TRUE);
		return servico;
	}
}
