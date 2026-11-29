/*
 * ADAPTADO PARA FINS ACADÊMICOS (ver frontend/README.md).
 * Baseado em: src/types/home.ts (tipos Appointment e AppointmentStatus).
 * Mantidos os estados do fluxo básico, com os mesmos rótulos em português. Removidos os estados e campos
 * ligados a pagamento, sinal, confirmação automática e promoções. Não é equivalente ao arquivo original.
 */

export type AppointmentStatus =
  | "AGENDADO"
  | "CONFIRMADO"
  | "CANCELADO"
  | "CONCLUIDO"
  | "NAO_COMPARECEU";

/** Rótulos em português para cada status. */
export const APPOINTMENT_STATUS_LABEL: Record<AppointmentStatus, string> = {
  AGENDADO: "Agendado",
  CONFIRMADO: "Confirmado",
  CANCELADO: "Cancelado",
  CONCLUIDO: "Concluído",
  NAO_COMPARECEU: "Não compareceu",
};

export type AppointmentServiceItem = {
  id: string;
  name: string;
  price: number;
  durationMin: number;
};

export type Appointment = {
  id: string;
  unitId: string;
  professionalId: string;
  professionalName: string;
  /** Data no formato YYYY-MM-DD. */
  date: string;
  /** Horário de início, HH:mm. */
  time: string;
  /** Horário de término, HH:mm. */
  endTime: string;
  status: AppointmentStatus;
  totalPrice: number;
  totalDurationMin: number;
  services: AppointmentServiceItem[];
};
