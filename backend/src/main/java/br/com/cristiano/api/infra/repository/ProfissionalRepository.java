/*
 * ADAPTADO PARA FINS ACADÊMICOS (ver backend/README.md).
 * Baseado em: br.com.cristiano.api.infra.repository.ProfissionalRepository.
 * Mantidas apenas as consultas de profissionais ativos. Removidas as demais consultas do produto
 * (isolamento por estabelecimento, vínculo com usuário e uso interno do controle de concorrência, este
 * descrito de forma conceitual em documentacao/15-diferenciais-tecnicos.md).
 */
package br.com.cristiano.api.infra.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.cristiano.api.domain.entity.Profissional;

public interface ProfissionalRepository extends JpaRepository<Profissional, Long> {

    List<Profissional> findByAtivoTrue();

    Optional<Profissional> findByIdAndAtivoTrue(Long id);
}
