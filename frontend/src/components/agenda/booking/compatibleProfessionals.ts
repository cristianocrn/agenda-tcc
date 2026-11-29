/**
 * Profissionais capazes de atender TODOS os serviços escolhidos (N2).
 * Regra inalterada: só entra quem tem todos os serviços vinculados (`every`); nenhum profissional incompatível é listado.
 * Novidade: falha ao consultar os serviços de um profissional não prova incompatibilidade. Se nenhum compatível foi
 * encontrado e houve falha, o resultado é "error" (não "none"), para o app não afirmar "combinação indisponível".
 */
export type CompatibleStatus = "ok" | "none" | "error" | "no-candidates";

export type CompatibleResult<P> = { professionals: P[]; failed: number; status: CompatibleStatus };

export async function resolveCompatibleProfessionals<P extends { id: string }>(
  candidates: P[],
  services: { id: string }[],
  fetchServices: (professionalId: string) => Promise<{ id: string }[]>,
): Promise<CompatibleResult<P>> {
  if (candidates.length === 0) return { professionals: [], failed: 0, status: "no-candidates" };
  const checked = await Promise.all(
    candidates.map(async (professional) => {
      try {
        return { professional, offered: await fetchServices(professional.id), failed: false };
      } catch {
        return { professional, offered: [] as { id: string }[], failed: true };
      }
    }),
  );
  const failed = checked.filter((c) => c.failed).length;
  const professionals = checked
    .filter((c) => !c.failed && services.every((s) => c.offered.some((o) => o.id === s.id)))
    .map((c) => c.professional);
  const status: CompatibleStatus = professionals.length > 0 ? "ok" : failed > 0 ? "error" : "none";
  return { professionals, failed, status };
}
