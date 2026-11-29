/*
 * ADAPTADO PARA FINS ACADÊMICOS (ver backend/README.md).
 * Baseado em: br.com.cristiano.api.application.appointment.dto.AppointmentResponseDTO.
 * Mantidos: identificação, período, status, totais e serviços do agendamento.
 * Removidos: dados de pagamento, sinal, confirmação e planos de cliente.
 * Os serviços usam uma classe interna simples, em lugar do DTO de catálogo do produto.
 * Acessores condensados.
 */
package br.com.cristiano.api.application.appointment.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class AppointmentResponseDTO {

	public static class ServiceItem {
		private Long id;
		private String name;
		private BigDecimal price;
		private Integer durationMin;

		public ServiceItem() {
		}

		public ServiceItem(Long id, String name, BigDecimal price, Integer durationMin) {
			this.id = id;
			this.name = name;
			this.price = price;
			this.durationMin = durationMin;
		}

		public Long getId() { return id; }
		public String getName() { return name; }
		public BigDecimal getPrice() { return price; }
		public Integer getDurationMin() { return durationMin; }
	}

	private Long id;
	private Long unitId;
	private Long professionalId;
	private String professionalName;
	private String date;
	private String startTime;
	private String endTime;
	private String status;
	private BigDecimal totalPrice;
	private Integer totalDurationMin;
	private List<ServiceItem> services = new ArrayList<>();

	public AppointmentResponseDTO() {
	}

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }
	public Long getUnitId() { return unitId; }
	public void setUnitId(Long unitId) { this.unitId = unitId; }
	public Long getProfessionalId() { return professionalId; }
	public void setProfessionalId(Long professionalId) { this.professionalId = professionalId; }
	public String getProfessionalName() { return professionalName; }
	public void setProfessionalName(String professionalName) { this.professionalName = professionalName; }
	public String getDate() { return date; }
	public void setDate(String date) { this.date = date; }
	public String getStartTime() { return startTime; }
	public void setStartTime(String startTime) { this.startTime = startTime; }
	public String getEndTime() { return endTime; }
	public void setEndTime(String endTime) { this.endTime = endTime; }
	public String getStatus() { return status; }
	public void setStatus(String status) { this.status = status; }
	public BigDecimal getTotalPrice() { return totalPrice; }
	public void setTotalPrice(BigDecimal totalPrice) { this.totalPrice = totalPrice; }
	public Integer getTotalDurationMin() { return totalDurationMin; }
	public void setTotalDurationMin(Integer totalDurationMin) { this.totalDurationMin = totalDurationMin; }
	public List<ServiceItem> getServices() { return services; }
	public void setServices(List<ServiceItem> services) { this.services = services; }
}
