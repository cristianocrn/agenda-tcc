package br.com.cristiano.api.domain.entity;

import java.time.LocalDate;
import java.time.LocalTime;

import br.com.cristiano.api.domain.enums.TipoBloqueioAgenda;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(
	name = "bloqueio_agenda_profissional",
	indexes = {
		@Index(name = "idx_bloqueio_agenda_profissional_profissional_id", columnList = "profissional_id"),
		@Index(name = "idx_bloqueio_agenda_profissional_data", columnList = "data_bloqueio"),
		@Index(name = "idx_bloqueio_agenda_profissional_profissional_data", columnList = "profissional_id, data_bloqueio"),
		@Index(name = "idx_bloqueio_agenda_profissional_ativo", columnList = "ativo")
	}
)
public class BloqueioAgendaProfissional {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "profissional_id", nullable = false)
	private Profissional profissional;

	@Column(name = "data_bloqueio", nullable = false)
	private LocalDate dataBloqueio;

	@Column(name = "hora_inicio")
	private LocalTime horaInicio;

	@Column(name = "hora_fim")
	private LocalTime horaFim;

	@Enumerated(EnumType.STRING)
	@Column(name = "tipo_bloqueio", nullable = false, length = 20)
	private TipoBloqueioAgenda tipoBloqueio;

	@Column(length = 255)
	private String observacao;

	@Column(nullable = false)
	private Boolean ativo = Boolean.TRUE;

	public BloqueioAgendaProfissional() {
	}

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public Profissional getProfissional() {
		return profissional;
	}

	public void setProfissional(Profissional profissional) {
		this.profissional = profissional;
	}

	public LocalDate getDataBloqueio() {
		return dataBloqueio;
	}

	public void setDataBloqueio(LocalDate dataBloqueio) {
		this.dataBloqueio = dataBloqueio;
	}

	public LocalTime getHoraInicio() {
		return horaInicio;
	}

	public void setHoraInicio(LocalTime horaInicio) {
		this.horaInicio = horaInicio;
	}

	public LocalTime getHoraFim() {
		return horaFim;
	}

	public void setHoraFim(LocalTime horaFim) {
		this.horaFim = horaFim;
	}

	public TipoBloqueioAgenda getTipoBloqueio() {
		return tipoBloqueio;
	}

	public void setTipoBloqueio(TipoBloqueioAgenda tipoBloqueio) {
		this.tipoBloqueio = tipoBloqueio;
	}

	public String getObservacao() {
		return observacao;
	}

	public void setObservacao(String observacao) {
		this.observacao = observacao;
	}

	public Boolean getAtivo() {
		return ativo;
	}

	public void setAtivo(Boolean ativo) {
		this.ativo = ativo;
	}
}
