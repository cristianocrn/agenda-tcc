/*
 * ADAPTADO PARA FINS ACADÊMICOS (ver backend/README.md).
 * Baseado em: br.com.cristiano.api.application.catalog.ProfessionalController.
 * Mantido apenas o endpoint de horários disponíveis. Removidas as listagens e os detalhes do catálogo.
 */
package br.com.cristiano.api.application.catalog;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import br.com.cristiano.api.application.appointment.dto.AvailableSlotResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/professionals")
@Tag(name = "Profissionais", description = "Disponibilidade de horários dos profissionais.")
public class ProfessionalController {

	private final ProfessionalCatalogService professionalCatalogService;

	public ProfessionalController(ProfessionalCatalogService professionalCatalogService) {
		this.professionalCatalogService = professionalCatalogService;
	}

	@GetMapping("/{id}/available-slots")
	@Operation(summary = "Listar horários disponíveis", description = "Retorna os slots disponíveis do profissional para a data informada.")
	public ResponseEntity<List<AvailableSlotResponseDTO>> findAvailableSlots(
			@PathVariable Long id,
			@RequestParam("date") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
			@RequestParam(value = "serviceIds", required = false) List<Long> serviceIds) {
		return ResponseEntity.ok(professionalCatalogService.findAvailableSlots(id, date, serviceIds == null ? new ArrayList<>() : serviceIds));
	}
}
