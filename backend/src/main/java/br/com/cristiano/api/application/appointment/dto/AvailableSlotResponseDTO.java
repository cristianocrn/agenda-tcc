package br.com.cristiano.api.application.appointment.dto;

public class AvailableSlotResponseDTO {

	private String date;
	private String time;

	public AvailableSlotResponseDTO() {
	}

	public String getDate() {
		return date;
	}

	public void setDate(String date) {
		this.date = date;
	}

	public String getTime() {
		return time;
	}

	public void setTime(String time) {
		this.time = time;
	}
}
