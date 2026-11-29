/** 0 = Domingo, 1 = Segunda, ..., 6 = Sábado */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type WorkingHours = {
  /** Ex: "09:00" */
  start: string;
  /** Ex: "18:00" */
  end: string;
};

/** Bloqueio de horário em um dia específico (ex: almoço 12:00–14:00). */
export type BlockedTimeRange = {
  /** Data no formato YYYY-MM-DD */
  date: string;
  /** Ex: "12:00" */
  start: string;
  /** Ex: "14:00" */
  end: string;
};

/** Horário bloqueado por slot (início do intervalo). Usado na interface visual de bloqueio. */
export type BlockedSlot = {
  /** Data no formato YYYY-MM-DD */
  date: string;
  /** Início do slot, ex: "09:00" */
  time: string;
};

export type SocialLink = {
  /** Rótulo exibido: "Instagram", "WhatsApp", "TikTok", etc. */
  label: string;
  /** URL completa ou deep-link (https://…, https://wa.me/…, etc.) */
  url: string;
};

export type Professional = {
  id: string;
  name: string;
  specialty: string;
  unitId?: string;
  businessId?: string;
  isActive: boolean;
  image?: string;
  /** Texto de apresentação / biografia do profissional */
  bio?: string;
  /** Links de redes sociais configurados no cadastro */
  socialLinks?: SocialLink[];
  /** Dias da semana que atende (0=Dom, 1=Seg, ..., 6=Sab). Default: Seg-Sáb. */
  workingDays?: Weekday[];
  /** Horário de início e fim de atendimento. Default: 09:00-18:00 */
  workingHours?: WorkingHours;
  /** Intervalo da agenda em minutos (ex: 15 ou 30). Define os horários exibidos para agendamento e bloqueio. */
  appointmentInterval?: number;
  /** Datas em que não atende (formato YYYY-MM-DD). Admin define folgas/feriados. */
  blockedDates?: string[];
  /** Horários bloqueados em dias específicos (ex: almoço). Não fica disponível para agendamento. */
  blockedTimeRanges?: BlockedTimeRange[];
  /** Slots bloqueados por data/hora (interface visual). Cada entrada = um horário indisponível. */
  blockedSlots?: BlockedSlot[];
};