/*
 * ADAPTADO PARA FINS ACADÊMICOS (ver backend/README.md).
 * Baseado em: br.com.cristiano.api.domain.entity.Agendamento.
 * Mantidos: relacionamentos centrais, período do atendimento, status, valor e itens de serviço.
 * Removidos: isolamento por estabelecimento, vínculo com o usuário autenticado e os campos dos
 * módulos de pagamento, confirmação e comunicação. Acessores condensados para leitura.
 * Não é equivalente à entidade integral do produto comercial.
 */
package br.com.cristiano.api.domain.entity;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

import br.com.cristiano.api.domain.enums.StatusAgendamento;
import jakarta.persistence.CascadeType;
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
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;

@Entity
@Table(
	name = "agendamento",
	indexes = {
		@Index(name = "idx_agendamento_cliente_data", columnList = "cliente_id, data_agendamento"),
		@Index(name = "idx_agendamento_profissional_data_hora", columnList = "profissional_id, data_agendamento, hora_inicio")
	}
)
public class Agendamento {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "cliente_id", nullable = false)
	private Cliente cliente;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "unidade_id", nullable = false)
	private Unidade unidade;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "profissional_id", nullable = false)
	private Profissional profissional;

	@Column(name = "data_agendamento", nullable = false)
	private LocalDate dataAgendamento;

	@Column(name = "hora_inicio", nullable = false)
	private LocalTime horaInicio;

	@Column(name = "hora_fim", nullable = false)
	private LocalTime horaFim;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 30)
	private StatusAgendamento status;

	@Column(name = "valor_total", nullable = false, precision = 10, scale = 2)
	private BigDecimal valorTotal;

	@Column(length = 255)
	private String observacao;

	@OneToMany(mappedBy = "agendamento", fetch = FetchType.LAZY, cascade = CascadeType.ALL, orphanRemoval = true)
	private List<AgendamentoServico> agendamentoServicos = new ArrayList<>();

	public Agendamento() {
	}

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }
	public Cliente getCliente() { return cliente; }
	public void setCliente(Cliente cliente) { this.cliente = cliente; }
	public Unidade getUnidade() { return unidade; }
	public void setUnidade(Unidade unidade) { this.unidade = unidade; }
	public Profissional getProfissional() { return profissional; }
	public void setProfissional(Profissional profissional) { this.profissional = profissional; }
	public LocalDate getDataAgendamento() { return dataAgendamento; }
	public void setDataAgendamento(LocalDate dataAgendamento) { this.dataAgendamento = dataAgendamento; }
	public LocalTime getHoraInicio() { return horaInicio; }
	public void setHoraInicio(LocalTime horaInicio) { this.horaInicio = horaInicio; }
	public LocalTime getHoraFim() { return horaFim; }
	public void setHoraFim(LocalTime horaFim) { this.horaFim = horaFim; }
	public StatusAgendamento getStatus() { return status; }
	public void setStatus(StatusAgendamento status) { this.status = status; }
	public BigDecimal getValorTotal() { return valorTotal; }
	public void setValorTotal(BigDecimal valorTotal) { this.valorTotal = valorTotal; }
	public String getObservacao() { return observacao; }
	public void setObservacao(String observacao) { this.observacao = observacao; }
	public List<AgendamentoServico> getAgendamentoServicos() { return agendamentoServicos; }
	public void setAgendamentoServicos(List<AgendamentoServico> agendamentoServicos) { this.agendamentoServicos = agendamentoServicos; }
}
