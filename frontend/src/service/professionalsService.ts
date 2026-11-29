/*
 * ADAPTADO PARA FINS ACADÊMICOS (ver frontend/README.md).
 *
 * Baseado em: src/service/professionalsService.ts (fetchProfessionalAvailableSlots) e nas consultas de
 * profissionais e serviços usadas pelo fluxo de agendamento. Omitidos: cadastro e edição de
 * profissionais, bloqueios de agenda, vínculos administrativos e o adaptador de respostas do produto.
 *
 * Contrato de API usado e não incluído no backend acadêmico (descrito em backend/README.md):
 *   GET /api/professionals/by-unit/{unitId} e GET /api/professionals/{id}/services.
 */
import { get } from "@/service/apiClient";
import type { SlotOption } from "@/service/agendaService";
import type { Professional } from "@/types/professional";
import type { Service } from "@/types/service";

type ApiSlot = string | { time?: string; available?: boolean };
type ApiProfessional = { id: number; name: string; specialty?: string | null; imageUrl?: string | null; workingDays?: number[] };
type ApiService = { id: number; name: string; durationMin: number; price: number; active?: boolean; categoryId?: number | null };

/** Os horários chegam como texto ("09:30") ou como objeto; sempre normalizados para HH:mm. */
export async function fetchProfessionalAvailableSlots(id: string, date: string, serviceIds: number[]): Promise<SlotOption[]> {
  const response = await get<ApiSlot[]>(`/api/professionals/${id}/available-slots`, { date, serviceIds });
  return (response ?? [])
    .map((slot): SlotOption | null => {
      const time = typeof slot === "string" ? slot : slot.time;
      if (!time) return null;
      const available = typeof slot === "string" ? true : slot.available !== false;
      return { time: time.slice(0, 5), disabled: !available };
    })
    .filter((slot): slot is SlotOption => slot !== null);
}

export async function fetchUnitProfessionals(unitId: string): Promise<Professional[]> {
  const response = await get<ApiProfessional[]>(`/api/professionals/by-unit/${unitId}`);
  return (response ?? []).map((item) => ({
    id: String(item.id),
    name: item.name,
    specialty: item.specialty ?? "",
    isActive: true,
    image: item.imageUrl ?? undefined,
    workingDays: item.workingDays as Professional["workingDays"],
  }));
}

export async function fetchProfessionalServices(professionalId: string): Promise<Service[]> {
  const response = await get<ApiService[]>(`/api/professionals/${professionalId}/services`);
  return (response ?? []).map((item) => ({
    id: String(item.id),
    name: item.name,
    durationMin: Number(item.durationMin),
    price: Number(item.price),
    isActive: item.active !== false,
    categoryId: item.categoryId != null ? String(item.categoryId) : undefined,
  }));
}
