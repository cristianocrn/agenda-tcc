/*
 * ADAPTADO PARA FINS ACADÊMICOS (ver backend/README.md).
 * Baseado em: br.com.cristiano.api.domain.entity.Profissional.
 * Mantidos: identificação, situação e jornada (início, fim e intervalo entre horários).
 * Removidos: isolamento por estabelecimento, vínculo com usuário, biografia, imagem, redes sociais
 * e as coleções de associação (serviços, unidades, dias de trabalho, bloqueios), que são
 * consultadas por repositórios próprios descritos em backend/README.md. Acessores condensados.
 * Não é equivalente à entidade integral do produto comercial.
 */
package br.com.cristiano.api.domain.entity;

import java.time.LocalTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;

@Entity
@Table(
	name = "profissional",
	indexes = {
		@Index(name = "idx_profissional_ativo", columnList = "ativo")
	}
)
public class Profissional {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, length = 150)
	private String nome;

	@Column(length = 150)
	private String especialidade;

	@Column(nullable = false)
	private Boolean ativo = Boolean.TRUE;

	@Column(name = "hora_inicio")
	private LocalTime horaInicio;

	@Column(name = "hora_fim")
	private LocalTime horaFim;

	@Column(name = "intervalo_agendamento_min")
	private Integer intervaloAgendamentoMin;

	public Profissional() {
	}

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }
	public String getNome() { return nome; }
	public void setNome(String nome) { this.nome = nome; }
	public String getEspecialidade() { return especialidade; }
	public void setEspecialidade(String especialidade) { this.especialidade = especialidade; }
	public Boolean getAtivo() { return ativo; }
	public void setAtivo(Boolean ativo) { this.ativo = ativo; }
	public LocalTime getHoraInicio() { return horaInicio; }
	public void setHoraInicio(LocalTime horaInicio) { this.horaInicio = horaInicio; }
	public LocalTime getHoraFim() { return horaFim; }
	public void setHoraFim(LocalTime horaFim) { this.horaFim = horaFim; }
	public Integer getIntervaloAgendamentoMin() { return intervaloAgendamentoMin; }
	public void setIntervaloAgendamentoMin(Integer intervaloAgendamentoMin) { this.intervaloAgendamentoMin = intervaloAgendamentoMin; }
}
