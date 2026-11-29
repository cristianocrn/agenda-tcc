/*
 * ADAPTADO PARA FINS ACADÊMICOS (ver backend/README.md).
 * Baseado em: br.com.cristiano.api.infra.repository.AgendamentoRepository.
 * Mantidas as consultas derivadas de conflito e disponibilidade (por profissional e data).
 * A consulta do histórico por cliente foi escrita para a versão acadêmica: no produto, o histórico é
 * obtido a partir do usuário autenticado. Removidas as consultas de isolamento por estabelecimento,
 * bloqueio de linha, confirmação e pagamento.
 */
package br.com.cristiano.api.infra.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.cristiano.api.domain.entity.Agendamento;
import br.com.cristiano.api.domain.enums.StatusAgendamento;

public interface AgendamentoRepository extends JpaRepository<Agendamento, Long> {

    List<Agendamento> findByClienteIdOrderByDataAgendamentoDescHoraInicioDesc(Long clienteId);

    List<Agendamento> findByProfissionalIdAndDataAgendamento(Long profissionalId, LocalDate data);

    List<Agendamento> findByProfissionalIdAndDataAgendamentoAndStatusNot(Long profissionalId, LocalDate data, StatusAgendamento status);
}
