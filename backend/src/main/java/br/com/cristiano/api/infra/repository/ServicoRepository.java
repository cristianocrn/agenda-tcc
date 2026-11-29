/*
 * ADAPTADO PARA FINS ACADÊMICOS (ver backend/README.md).
 * Baseado em: br.com.cristiano.api.infra.repository.ServicoRepository.
 * Removidas as consultas por categoria, por estabelecimento e as contagens.
 */
package br.com.cristiano.api.infra.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.cristiano.api.domain.entity.Servico;

public interface ServicoRepository extends JpaRepository<Servico, Long> {

    List<Servico> findByAtivoTrue();

    Optional<Servico> findByIdAndAtivoTrue(Long id);
}
