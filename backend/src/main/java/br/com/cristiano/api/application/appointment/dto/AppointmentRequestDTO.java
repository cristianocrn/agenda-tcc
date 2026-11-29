/*
 * ADAPTADO PARA FINS ACADÊMICOS (ver backend/README.md).
 * Baseado em: br.com.cristiano.api.application.appointment.dto.AppointmentRequestDTO.
 * Mantidos: unidade, profissional, serviços, data, horário, cliente e observação.
 * Removidos: campos de pagamento, sinal, planos de cliente, campanhas e comunicação.
 * Acessores condensados.
 */
package br.com.cristiano.api.application.appointment.dto;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

public class AppointmentRequestDTO {

	private Long unitId;
	private Long professionalId;
	private List<Long> serviceIds = new ArrayList<>();
	private LocalDate date;
	private LocalTime startTime;
	private Long customerId;
	private String observation;

	public AppointmentRequestDTO() {
	}

	public Long getUnitId() { return unitId; }
	public void setUnitId(Long unitId) { this.unitId = unitId; }
	public Long getProfessionalId() { return professionalId; }
	public void setProfessionalId(Long professionalId) { this.professionalId = professionalId; }
	public List<Long> getServiceIds() { return serviceIds; }
	public void setServiceIds(List<Long> serviceIds) { this.serviceIds = serviceIds; }
	public LocalDate getDate() { return date; }
	public void setDate(LocalDate date) { this.date = date; }
	public LocalTime getStartTime() { return startTime; }
	public void setStartTime(LocalTime startTime) { this.startTime = startTime; }
	public Long getCustomerId() { return customerId; }
	public void setCustomerId(Long customerId) { this.customerId = customerId; }
	public String getObservation() { return observation; }
	public void setObservation(String observation) { this.observation = observation; }
}
