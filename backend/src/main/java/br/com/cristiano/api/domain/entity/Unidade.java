/*
 * ADAPTADO PARA FINS ACADÊMICOS (ver backend/README.md).
 * Baseado em: br.com.cristiano.api.domain.entity.Unidade (unidade de atendimento do estabelecimento).
 * Mantidos: nome, endereço, cidade e situação. Removidos: isolamento por estabelecimento, imagens,
 * contatos, geolocalização e demais campos de apresentação. Acessores condensados.
 * Não é equivalente à entidade integral do produto comercial.
 */
package br.com.cristiano.api.domain.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "unidade")
public class Unidade {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, length = 150)
	private String nome;

	@Column(length = 255)
	private String endereco;

	@Column(length = 120)
	private String cidade;

	@Column(nullable = false)
	private Boolean ativo = Boolean.TRUE;

	public Unidade() {
	}

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }
	public String getNome() { return nome; }
	public void setNome(String nome) { this.nome = nome; }
	public String getEndereco() { return endereco; }
	public void setEndereco(String endereco) { this.endereco = endereco; }
	public String getCidade() { return cidade; }
	public void setCidade(String cidade) { this.cidade = cidade; }
	public Boolean getAtivo() { return ativo; }
	public void setAtivo(Boolean ativo) { this.ativo = ativo; }
}
