/*
 * ADAPTADO PARA FINS ACADÊMICOS (ver backend/README.md).
 * Baseado em: br.com.cristiano.api.application.appointment.dto.UpdateAppointmentStatusRequest.
 * Removido o campo de forma de pagamento.
 */
package br.com.cristiano.api.application.appointment.dto;

public class UpdateAppointmentStatusRequest {

	private String status;

	public UpdateAppointmentStatusRequest() {
	}

	public String getStatus() {
		return status;
	}

	public void setStatus(String status) {
		this.status = status;
	}
}
