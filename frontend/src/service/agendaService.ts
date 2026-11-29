/*
 * ADAPTADO PARA FINS ACADÊMICOS (ver frontend/README.md).
 * Baseado em: src/service/agendaService.ts, que reexporta o tipo SlotOption definido no adaptador de API do
 * produto. Aqui está apenas esse tipo, necessário ao componente BookingSlotGroups (copiado sem alterações).
 * Todo o restante do serviço original foi omitido.
 */
export type SlotOption = {
  /** Horário no formato HH:mm. */
  time: string;
  /** Verdadeiro quando o horário não pode ser escolhido. */
  disabled: boolean;
};
