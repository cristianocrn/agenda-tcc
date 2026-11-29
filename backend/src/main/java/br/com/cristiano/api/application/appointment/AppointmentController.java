/*
 * ADAPTADO PARA FINS ACADÊMICOS (ver backend/README.md).
 * Baseado em: br.com.cristiano.api.application.appointment.AppointmentController.
 * Mantidos: criação, consulta, histórico, cancelamento e atualização de status.
 * Removidos: autenticação e autorização por perfil, atualização de dados do agendamento,
 * conclusão de atendimento, checkout e demais operações dos módulos financeiros.
 * O histórico recebe o cliente como parâmetro; no produto ele vem da identidade autenticada.
 */
package br.com.cristiano.api.application.appointment;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import br.com.cristiano.api.application.appointment.dto.AppointmentRequestDTO;
import br.com.cristiano.api.application.appointment.dto.AppointmentResponseDTO;
import br.com.cristiano.api.application.appointment.dto.UpdateAppointmentStatusRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/appointments")
@Tag(name = "Agendamentos", description = "Endpoints para criação, consulta e cancelamento de agendamentos.")
public class AppointmentController {

	private final AppointmentService appointmentService;

	public AppointmentController(AppointmentService appointmentService) {
		this.appointmentService = appointmentService;
	}

	@PostMapping
	@Operation(summary = "Criar agendamento", description = "Cria um agendamento para o cliente informado.")
	public ResponseEntity<AppointmentResponseDTO> create(@RequestBody AppointmentRequestDTO request) {
		return ResponseEntity.status(HttpStatus.CREATED).body(appointmentService.create(request));
	}

	@GetMapping("/{id}")
	@Operation(summary = "Buscar agendamento por id", description = "Retorna um agendamento.")
	public ResponseEntity<AppointmentResponseDTO> findById(@PathVariable Long id) {
		return ResponseEntity.ok(appointmentService.findById(id));
	}

	@GetMapping("/history")
	@Operation(summary = "Histórico de agendamentos", description = "Retorna os agendamentos do cliente, do mais recente ao mais antigo.")
	public ResponseEntity<List<AppointmentResponseDTO>> history(@RequestParam Long customerId) {
		return ResponseEntity.ok(appointmentService.historyByCustomer(customerId));
	}

	@PatchMapping("/{id}/cancel")
	@Operation(summary = "Cancelar agendamento", description = "Cancela um agendamento dentro do prazo permitido.")
	public ResponseEntity<AppointmentResponseDTO> cancel(@PathVariable Long id) {
		return ResponseEntity.ok(appointmentService.cancel(id));
	}

	@PatchMapping("/{id}/status")
	@Operation(summary = "Atualizar status do agendamento", description = "Atualiza manualmente o status, respeitando as transições permitidas.")
	public ResponseEntity<AppointmentResponseDTO> updateStatus(@PathVariable Long id, @RequestBody UpdateAppointmentStatusRequest request) {
		return ResponseEntity.ok(appointmentService.updateStatus(id, request));
	}
}
