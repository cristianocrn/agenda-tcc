/*
 * ADAPTADO PARA FINS ACADÊMICOS (ver backend/README.md).
 * Baseado em: br.com.cristiano.api.domain.entity.Cliente.
 * Mantidos: identificação e contato básicos. Removidos: isolamento por estabelecimento, política de
 * sinal, preferências de comunicação, auditoria e demais campos dos módulos comerciais.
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
@Table(name = "cliente")
public class Cliente {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, length = 150)
	private String nome;

	@Column(length = 150)
	private String email;

	@Column(length = 30)
	private String telefone;

	@Column(nullable = false)
	private Boolean ativo = Boolean.TRUE;

	public Cliente() {
	}

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }
	public String getNome() { return nome; }
	public void setNome(String nome) { this.nome = nome; }
	public String getEmail() { return email; }
	public void setEmail(String email) { this.email = email; }
	public String getTelefone() { return telefone; }
	public void setTelefone(String telefone) { this.telefone = telefone; }
	public Boolean getAtivo() { return ativo; }
	public void setAtivo(Boolean ativo) { this.ativo = ativo; }
}
