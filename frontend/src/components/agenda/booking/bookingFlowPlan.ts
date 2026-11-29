/**
 * Planejamento PURO do fluxo de reserva V2 (sem React, sem rede).
 *
 * Dois caminhos convergem para a MESMA revisão e a MESMA chamada de criação do backend:
 *  - "service-first":      Serviço → Profissional → Horário → Confirmar
 *  - "professional-first": Profissional → Serviço → Horário → Confirmar
 *
 * Aqui ficam só a ordem/rótulos das etapas e a revalidação das seleções dependentes. Regras de
 * disponibilidade, duração, sinal e planos continuam exclusivamente no backend e nos serviços existentes.
 */
import type { Step } from "@/ui";

export type BookingFlowKind = "service-first" | "professional-first";
export type BookingStepKey = "service" | "professional" | "datetime" | "confirm";

export const STEP_LABEL: Record<BookingStepKey, string> = {
  service: "Serviço",
  professional: "Profissional",
  datetime: "Horário",
  confirm: "Confirmar",
};

export const FLOW_ORDER: Record<BookingFlowKind, BookingStepKey[]> = {
  "service-first": ["service", "professional", "datetime", "confirm"],
  "professional-first": ["professional", "service", "datetime", "confirm"],
};

/** Indicador de progresso na ordem do fluxo escolhido: etapas antes da atual = concluídas. */
export function buildStepStates(kind: BookingFlowKind, current: BookingStepKey): Step[] {
  const order = FLOW_ORDER[kind];
  const at = order.indexOf(current);
  return order.map((key, i) => ({
    label: STEP_LABEL[key],
    state: i < at ? "done" : i === at ? "current" : "upcoming",
  }));
}

/** Passo anterior no fluxo (null na primeira etapa). */
export function previousStep(kind: BookingFlowKind, current: BookingStepKey): BookingStepKey | null {
  const order = FLOW_ORDER[kind];
  const at = order.indexOf(current);
  return at > 0 ? order[at - 1]! : null;
}

/** Serviços que o profissional realiza (só ativos já devem vir na lista oferecida). */
export function servicesForProfessional<S extends { id: string }>(all: S[], offered: { id: string }[]): S[] {
  const ids = new Set(offered.map((s) => s.id));
  return all.filter((s) => ids.has(s.id));
}

export type Revalidated<S, P> = {
  services: S[];
  professional: P | null;
  droppedServices: S[];
  professionalDropped: boolean;
};

/**
 * Revalida as seleções dependentes depois de uma troca:
 *  - profissional escolhido primeiro: mantém só serviços que ele oferece;
 *  - serviços escolhidos primeiro: descarta o profissional que não realiza todos.
 * `offeredIds` = ids dos serviços do profissional atual; `compatibleProfessionalIds` = profissionais que atendem todos os serviços.
 */
export function revalidateSelection<S extends { id: string }, P extends { id: string }>(args: {
  kind: BookingFlowKind;
  services: S[];
  professional: P | null;
  offeredIds?: ReadonlySet<string> | null;
  compatibleProfessionalIds?: ReadonlySet<string> | null;
}): Revalidated<S, P> {
  const { kind, services, professional } = args;
  if (kind === "professional-first") {
    if (!professional || !args.offeredIds) return { services, professional, droppedServices: [], professionalDropped: false };
    const kept = services.filter((s) => args.offeredIds!.has(s.id));
    return { services: kept, professional, droppedServices: services.filter((s) => !args.offeredIds!.has(s.id)), professionalDropped: false };
  }
  if (!professional || !args.compatibleProfessionalIds) return { services, professional, droppedServices: [], professionalDropped: false };
  const keep = args.compatibleProfessionalIds.has(professional.id);
  return { services, professional: keep ? professional : null, droppedServices: [], professionalDropped: !keep };
}

/** Data/horário só valem enquanto serviços e profissional não mudam (mesma chave = seleção preservada). */
export function selectionKey(serviceIds: string[], professionalId: string | null): string {
  return `${[...serviceIds].sort().join(",")}|${professionalId ?? ""}`;
}

export function shouldClearSlot(previousKey: string | null, nextKey: string): boolean {
  return previousKey !== null && previousKey !== nextKey;
}
