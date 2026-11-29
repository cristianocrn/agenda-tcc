/*
 * ESCRITO PARA A VERSÃO ACADÊMICA (não é cópia nem adaptação de um arquivo do projeto comercial).
 * Hook que consulta os horários disponíveis de um profissional em uma data, para os serviços escolhidos.
 * No produto, a mesma consulta é feita diretamente pelas telas de agendamento.
 */
import { useEffect, useState } from "react";
import { fetchProfessionalAvailableSlots } from "@/service/professionalsService";
import type { SlotOption } from "@/service/agendaService";

type State = { slots: SlotOption[]; loading: boolean; failed: boolean };

/**
 * @param professionalId profissional escolhido (sem ele, nada é consultado)
 * @param dateKey data no formato YYYY-MM-DD
 * @param serviceIds serviços escolhidos, pois a duração total define quais horários cabem
 * @param refreshKey altere para forçar nova consulta, por exemplo após um horário ser recusado
 */
export function useAvailableSlots(professionalId: string | null, dateKey: string | null, serviceIds: number[], refreshKey = 0): State {
  const [state, setState] = useState<State>({ slots: [], loading: false, failed: false });
  const servicesSignature = serviceIds.join(",");

  useEffect(() => {
    if (!professionalId || !dateKey) {
      setState({ slots: [], loading: false, failed: false });
      return;
    }
    let cancelled = false;
    setState((previous) => ({ ...previous, loading: true, failed: false }));
    fetchProfessionalAvailableSlots(professionalId, dateKey, servicesSignature ? servicesSignature.split(",").map(Number) : [])
      .then((slots) => { if (!cancelled) setState({ slots, loading: false, failed: false }); })
      .catch(() => { if (!cancelled) setState({ slots: [], loading: false, failed: true }); });
    // Evita que uma resposta antiga sobrescreva a de uma seleção mais nova.
    return () => { cancelled = true; };
  }, [professionalId, dateKey, servicesSignature, refreshKey]);

  return state;
}
