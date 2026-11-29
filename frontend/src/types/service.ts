export type Service = {
  id: string;
  name: string;
  durationMin: number;
  price: number;
  unitId?: string;
  businessId?: string;
  description?: string;
  isActive: boolean;
  image?: string;
  categoryId?: string;
  /** Preço promocional ativo retornado pelo backend (menor que price) */
  promotionalPrice?: number;
  promotionId?: string;
  promotionName?: string;
};