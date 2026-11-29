import type { Service } from "@/types/service";

// mesma regra do total efetivo do BookingModal; manter em sincronia
export function effectiveServicesTotal(services: Service[]): number {
  const hasPromotion = services.some((s) => s.promotionalPrice != null && s.promotionalPrice < s.price);
  return services.reduce(
    (sum, s) => sum + (hasPromotion ? (s.promotionalPrice ?? s.price ?? 0) : (s.price ?? 0)),
    0
  );
}
