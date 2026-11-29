/*
 * ADAPTADO PARA FINS ACADÊMICOS (ver backend/README.md).
 * Baseado em: br.com.cristiano.api.domain.entity.Servico.
 * Mantidos: nome, duração, preço e situação. Removidos: isolamento por estabelecimento,
 * categoria, imagem e vínculos com módulos não incluídos. Acessores condensados.
 * Não é equivalente à entidade integral do produto comercial.
 */
package br.com.cristiano.api.domain.entity;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;

@Entity
@Table(
	name = "servico",
	indexes = {
		@Index(name = "idx_servico_ativo", columnList = "ativo")
	}
)
public class Servico {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, length = 150)
	private String nome;

	@Column(name = "duracao_minutos", nullable = false)
	private Integer duracaoMinutos;

	@Column(nullable = false, precision = 10, scale = 2)
	private BigDecimal preco;

	@Column(columnDefinition = "TEXT")
	private String descricao;

	@Column(nullable = false)
	private Boolean ativo = Boolean.TRUE;

	public Servico() {
	}

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }
	public String getNome() { return nome; }
	public void setNome(String nome) { this.nome = nome; }
	public Integer getDuracaoMinutos() { return duracaoMinutos; }
	public void setDuracaoMinutos(Integer duracaoMinutos) { this.duracaoMinutos = duracaoMinutos; }
	public BigDecimal getPreco() { return preco; }
	public void setPreco(BigDecimal preco) { this.preco = preco; }
	public String getDescricao() { return descricao; }
	public void setDescricao(String descricao) { this.descricao = descricao; }
	public Boolean getAtivo() { return ativo; }
	public void setAtivo(Boolean ativo) { this.ativo = ativo; }
}
