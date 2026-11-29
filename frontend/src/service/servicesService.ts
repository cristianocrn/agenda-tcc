/*
 * ADAPTADO PARA FINS ACADÊMICOS (ver frontend/README.md).
 * Baseado em: src/service/servicesService.ts (fetchServices). Omitidos: cadastro e edição de serviços,
 * categorias, imagens e o adaptador de respostas do produto. Usa GET /api/services, que não faz parte
 * do backend acadêmico (ver backend/README.md).
 */
import { get } from "@/service/apiClient";
import type { Service } from "@/types/service";

type ApiService = { id: number; name: string; durationMin: number; price: number; active?: boolean; categoryId?: number | null };

export async function fetchServices(): Promise<Service[]> {
  const response = await get<ApiService[]>("/api/services");
  return (response ?? []).map((item) => ({
    id: String(item.id),
    name: item.name,
    durationMin: Number(item.durationMin),
    price: Number(item.price),
    isActive: item.active !== false,
    categoryId: item.categoryId != null ? String(item.categoryId) : undefined,
  }));
}
