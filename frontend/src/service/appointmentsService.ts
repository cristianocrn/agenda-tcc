/*
 * ADAPTADO PARA FINS ACADÊMICOS (ver frontend/README.md).
 *
 * Baseado em: src/service/appointmentsService.ts (createAppointment, cancelAppointment e busca do histórico)
 * e no mapeamento de resposta do adaptador de API do produto. Aqui o contrato é o do backend acadêmico
 * (backend/README.md). Omitidos: pagamento, sinal, planos de cliente, campanhas, perfis administrativos,
 * conclusão de atendimento, checkout e a leitura da identidade do usuário (o cliente é informado).
 */
import { get, patch, post } from "@/service/apiClient";
import type { Appointment, AppointmentStatus } from "@/types/appointment";

export type CreateAppointmentPayload = {
  customerId: string;
  unitId: string;
  professionalId: string;
  serviceIds: number[];
  /** Data no formato YYYY-MM-DD. */
  date: string;
  /** Horário no formato HH:mm. */
  time: string;
  observation?: string;
};

type ApiAppointment = {
  id: number;
  unitId: number;
  professionalId: number;
  professionalName: string;
  date: string;
  startTime: string;
  endTime: string;
  status: string;
  totalPrice: number;
  totalDurationMin: number;
  services?: { id: number; name: string; price: number; durationMin: number }[];
};

const STATUSES: AppointmentStatus[] = ["AGENDADO", "CONFIRMADO", "CANCELADO", "CONCLUIDO", "NAO_COMPARECEU"];

function mapAppointment(raw: ApiAppointment): Appointment {
  return {
    id: String(raw.id),
    unitId: String(raw.unitId),
    professionalId: String(raw.professionalId),
    professionalName: raw.professionalName,
    date: raw.date,
    time: raw.startTime.slice(0, 5),
    endTime: raw.endTime.slice(0, 5),
    status: STATUSES.includes(raw.status as AppointmentStatus) ? (raw.status as AppointmentStatus) : "AGENDADO",
    totalPrice: Number(raw.totalPrice),
    totalDurationMin: Number(raw.totalDurationMin),
    services: (raw.services ?? []).map((service) => ({
      id: String(service.id),
      name: service.name,
      price: Number(service.price),
      durationMin: Number(service.durationMin),
    })),
  };
}

export async function createAppointment(payload: CreateAppointmentPayload): Promise<Appointment> {
  const response = await post<ApiAppointment>("/api/appointments", {
    customerId: Number(payload.customerId),
    unitId: Number(payload.unitId),
    professionalId: Number(payload.professionalId),
    serviceIds: payload.serviceIds.filter((id) => Number.isFinite(id)),
    date: payload.date,
    // O backend espera HH:mm:ss.
    startTime: payload.time.length === 5 ? `${payload.time}:00` : payload.time,
    observation: payload.observation,
  });
  return mapAppointment(response);
}

export async function fetchAppointmentHistory(customerId: string): Promise<Appointment[]> {
  const response = await get<ApiAppointment[]>("/api/appointments/history", { customerId });
  return (response ?? []).map(mapAppointment);
}

export async function cancelAppointment(id: string): Promise<Appointment> {
  return mapAppointment(await patch<ApiAppointment>(`/api/appointments/${id}/cancel`));
}
