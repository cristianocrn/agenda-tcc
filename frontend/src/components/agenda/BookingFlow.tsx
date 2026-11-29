/*
 * ESCRITO PARA A VERSÃO ACADÊMICA (ver frontend/README.md).
 *
 * Orquestração simplificada do fluxo de agendamento do cliente, "serviço primeiro":
 *   Serviço -> Profissional -> Data e horário -> Confirmar.
 * Reúne os componentes de etapa do projeto comercial, originais (BookingDayStrip, BookingSlotGroups) e
 * adaptados (BookingServiceStep, BookingProfessionalStep, BookingSummaryCard) e a lógica pura de bookingFlowPlan e
 * compatibleProfessionals. NÃO é cópia nem equivalente ao componente BookingModal do produto, que tem
 * mais de 1.700 linhas e trata outros fluxos (profissional primeiro, remarcação, pagamento, equipe).
 *
 * Simplificações: o seletor "Ver mês" apenas avança a faixa de dias exibida em 14 dias; não há calendário
 * mensal, categorias de serviço, promoções nem confirmação de pagamento. O fluxo é só "serviço primeiro".
 * O intervalo de agenda do profissional não é lido da API; o resumo assume 30 minutos por horário.
 * `onBooked` é o ponto de integração: quem usa o componente decide como atualizar o histórico.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ScrollView, View } from "react-native";
import { useAvailableSlots } from "@/hooks/useAvailableSlots";
import { ApiError } from "@/service/apiClient";
import { createAppointment } from "@/service/appointmentsService";
import { fetchProfessionalServices, fetchUnitProfessionals } from "@/service/professionalsService";
import { fetchServices } from "@/service/servicesService";
import type { Appointment } from "@/types/appointment";
import type { Professional } from "@/types/professional";
import type { Service } from "@/types/service";
import { Button, Steps, Text } from "@/ui";
import { SPACING } from "@/ui/tokens";
import { BookingDayStrip } from "./booking/BookingDayStrip";
import { BookingProfessionalStep } from "./booking/BookingProfessionalStep";
import { BookingServiceStep } from "./booking/BookingServiceStep";
import { BookingSlotGroups } from "./booking/BookingSlotGroups";
import { BookingStepHeader } from "./booking/BookingStepHeader";
import { BookingStickyFooter } from "./booking/BookingStickyFooter";
import { BookingSummaryCard } from "./booking/BookingSummaryCard";
import { buildStepStates, type BookingStepKey } from "./booking/bookingFlowPlan";
import { resolveCompatibleProfessionals, type CompatibleStatus } from "./booking/compatibleProfessionals";
import { effectiveServicesTotal } from "./booking/bookingTotals";
import { useBookingFlowV2, type BookingFlowStep } from "./booking/useBookingFlowV2";

type Props = {
  unitId: string;
  customerId: string;
  onClose: () => void;
  onBooked: (appointment: Appointment) => void;
};

const DAYS_SHOWN = 14;
const STEP_KEY: Record<BookingFlowStep, BookingStepKey> = { services: "service", professional: "professional", datetime: "datetime" };

const toDateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

export function BookingFlow({ unitId, customerId, onClose, onBooked }: Props) {
  const flow = useBookingFlowV2();
  const [confirming, setConfirming] = useState(false);

  const [services, setServices] = useState<Service[]>([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [compatibleStatus, setCompatibleStatus] = useState<CompatibleStatus | null>(null);
  const [loadingProfessionals, setLoadingProfessionals] = useState(false);
  const professionalsRequest = useRef(0);
  const [professional, setProfessional] = useState<Professional | null>(null);

  const [dayOffset, setDayOffset] = useState(0);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [slotsRefresh, setSlotsRefresh] = useState(0);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedServices = useMemo(() => services.filter((service) => selectedIds.has(service.id)), [services, selectedIds]);
  const serviceIds = useMemo(() => selectedServices.map((service) => Number(service.id)), [selectedServices]);
  const totalDuration = selectedServices.reduce((sum, service) => sum + service.durationMin, 0);
  const effectiveTotal = effectiveServicesTotal(selectedServices);
  const listTotal = selectedServices.reduce((sum, service) => sum + service.price, 0);

  const step: BookingFlowStep = flow.trail[flow.trail.length - 1] ?? "services";
  const stepStates = buildStepStates("service-first", confirming ? "confirm" : STEP_KEY[step]);
  const dateKey = selectedDate ? toDateKey(selectedDate) : null;
  const { slots, loading: loadingSlots, failed: slotsFailed } = useAvailableSlots(professional?.id ?? null, dateKey, serviceIds, slotsRefresh);

  useEffect(() => { flow.enter("services"); }, [flow.enter]);

  useEffect(() => {
    let cancelled = false;
    fetchServices()
      .then((all) => { if (!cancelled) setServices(all.filter((service) => service.isActive)); })
      .catch(() => { if (!cancelled) setServices([]); })
      .finally(() => { if (!cancelled) setLoadingServices(false); });
    return () => { cancelled = true; };
  }, []);

  const loadCompatibleProfessionals = useCallback(async () => {
    // A lista anterior pertence a outra seleção: some enquanto a nova é calculada.
    const request = ++professionalsRequest.current;
    setProfessionals([]);
    setCompatibleStatus(null);
    setLoadingProfessionals(true);
    try {
      const candidates = await fetchUnitProfessionals(unitId);
      // Só entra quem realiza TODOS os serviços escolhidos.
      const result = await resolveCompatibleProfessionals(candidates, selectedServices, fetchProfessionalServices);
      if (request !== professionalsRequest.current) return; // resposta de uma consulta mais antiga
      setProfessionals(result.professionals);
      setCompatibleStatus(result.status);
    } catch {
      if (request !== professionalsRequest.current) return;
      setProfessionals([]);
      setCompatibleStatus("error");
    } finally {
      if (request === professionalsRequest.current) setLoadingProfessionals(false);
    }
  }, [unitId, selectedServices]);

  const toggleService = (service: Service) => {
    setSelectedIds((previous) => {
      const next = new Set(previous);
      if (next.has(service.id)) next.delete(service.id); else next.add(service.id);
      return next;
    });
    // Data e horário dependem dos serviços e do profissional: voltam a ser escolhidos.
    setProfessional(null);
    setSelectedDate(null);
    setSelectedTime(null);
  };

  const continueFromServices = () => {
    flow.enter("professional");
    void loadCompatibleProfessionals();
  };

  const chooseProfessional = (chosen: Professional) => {
    setProfessional(chosen);
    setSelectedDate(null);
    setSelectedTime(null);
    flow.enter("datetime");
  };

  const goBack = () => {
    setError(null);
    if (confirming) setConfirming(false);
    else flow.back();
  };

  const days = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() + dayOffset);
    return Array.from({ length: DAYS_SHOWN }, (_, index) => {
      const day = new Date(start);
      day.setDate(start.getDate() + index);
      return day;
    });
  }, [dayOffset]);

  const isDayDisabled = (day: Date) =>
    !!professional?.workingDays && !professional.workingDays.includes(day.getDay() as 0 | 1 | 2 | 3 | 4 | 5 | 6);

  const monthLabel = (selectedDate ?? days[0]!).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  const dateLabel = selectedDate?.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long" }) ?? null;

  const confirm = async () => {
    if (!professional || !dateKey || !selectedTime || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const appointment = await createAppointment({
        customerId, unitId, professionalId: professional.id, serviceIds, date: dateKey, time: selectedTime,
      });
      onBooked(appointment);
    } catch (failure) {
      if (failure instanceof ApiError && (failure.status === 400 || failure.status === 409)) {
        // Horário recusado pelo servidor (por exemplo, ocupado por outra reserva): volta e atualiza a lista.
        setError(failure.message);
        setSelectedTime(null);
        setSlotsRefresh((value) => value + 1);
        setConfirming(false);
      } else {
        setError("Não foi possível concluir o agendamento. Tente novamente.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (step === "services" && !confirming) {
    return (
      <BookingServiceStep
        services={services}
        selectedIds={selectedIds}
        onToggle={toggleService}
        loading={loadingServices}
        selectedCount={selectedServices.length}
        totalDuration={totalDuration}
        totalPrice={effectiveTotal}
        continueLabel="Continuar"
        continueDisabled={selectedServices.length === 0}
        stepStates={stepStates}
        onContinue={continueFromServices}
        onCancel={onClose}
      />
    );
  }

  if (step === "professional" && !confirming) {
    return (
      <BookingProfessionalStep
        professionals={professionals}
        services={selectedServices}
        selectedProfessionalId={professional?.id ?? null}
        onSelect={chooseProfessional}
        onCancel={onClose}
        onBack={goBack}
        stepStates={stepStates}
        retrying={loadingProfessionals}
        emptyReason={compatibleStatus === "none" || compatibleStatus === "error" ? compatibleStatus : null}
        onChangeServices={goBack}
        onRetry={() => void loadCompatibleProfessionals()}
      />
    );
  }

  const headerTitle = confirming ? "Confirmar" : "Agendar";
  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: SPACING.xl, paddingBottom: SPACING.lg, gap: SPACING.lg }}>
        <BookingStepHeader title={headerTitle} onBack={goBack} />
        <Steps steps={stepStates} />
        {error ? <Text accessibilityRole="alert" tone="danger">{error}</Text> : null}
        {confirming ? (
          <BookingSummaryCard
            services={selectedServices.map((service) => ({
              service,
              hasPromotion: typeof service.promotionalPrice === "number" && service.promotionalPrice < service.price,
            }))}
            hasPromotion={effectiveTotal < listTotal}
            totalServicePrice={listTotal}
            totalPromotionalPrice={effectiveTotal}
            savings={listTotal - effectiveTotal}
            dateLabel={dateLabel}
            selectedTime={selectedTime}
            serviceDurationMinutes={totalDuration}
            requiredSlotsLabel={`${Math.ceil(totalDuration / (professional?.appointmentInterval ?? 30))} horários`}
            unitName={null}
          />
        ) : (
          <>
            <BookingDayStrip
              days={days}
              selectedDate={selectedDate}
              isDisabled={isDayDisabled}
              onSelect={(day) => { setSelectedDate(day); setSelectedTime(null); }}
              monthLabel={monthLabel}
              onOpenMonth={() => setDayOffset((offset) => offset + DAYS_SHOWN)}
            />
            {selectedDate === null ? (
              <Text tone="muted">Escolha um dia para ver os horários.</Text>
            ) : loadingSlots ? (
              <Text tone="muted" accessibilityLiveRegion="polite">Carregando horários…</Text>
            ) : slotsFailed ? (
              <Text tone="danger" accessibilityRole="alert">Não foi possível carregar os horários. Tente novamente.</Text>
            ) : slots.length === 0 ? (
              <Text tone="muted">Nenhum horário disponível neste dia.</Text>
            ) : (
              <BookingSlotGroups
                slots={slots}
                selectedTime={selectedTime}
                onSelect={(slot) => { if (!slot.disabled) setSelectedTime(slot.time); }}
              />
            )}
          </>
        )}
      </ScrollView>
      <BookingStickyFooter>
        <View style={{ gap: SPACING.sm }}>
          {confirming ? (
            <Button title="Confirmar agendamento" onPress={() => void confirm()} loading={submitting} fullWidth size="lg" />
          ) : (
            <Button title="Continuar" onPress={() => setConfirming(true)} disabled={!selectedTime} fullWidth size="lg" />
          )}
          <Button title="Cancelar" onPress={onClose} variant="secondary" fullWidth />
        </View>
      </BookingStickyFooter>
    </View>
  );
}
