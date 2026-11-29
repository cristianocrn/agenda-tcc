/*
 * ESCRITO PARA A VERSÃO ACADÊMICA (ver frontend/README.md).
 *
 * Lista de histórico de agendamentos do cliente, com cancelamento em duas etapas. Foi escrita com base no
 * comportamento da tela de histórico do produto (src/app/(app)/(tabs)/historico.tsx), que tem mais de 900
 * linhas e trata perfis administrativos, pagamentos e remarcação. NÃO é cópia nem equivalente a essa tela.
 */
import React, { useCallback, useEffect, useState } from "react";
import { ScrollView, View } from "react-native";
import AppointmentStatusBadge from "@/components/AppointmentStatusBadge";
import { ApiError } from "@/service/apiClient";
import { cancelAppointment, fetchAppointmentHistory } from "@/service/appointmentsService";
import type { Appointment } from "@/types/appointment";
import { Button, Card, Text } from "@/ui";
import { SPACING } from "@/ui/tokens";

const money = (value: number) => `R$ ${value.toFixed(2).replace(".", ",")}`;
const formatDate = (value: string) => value.split("-").reverse().join("/");
/** Só agendamentos ainda em aberto podem ser cancelados; o servidor aplica o prazo. */
const canCancel = (appointment: Appointment) => appointment.status === "AGENDADO" || appointment.status === "CONFIRMADO";

export function AppointmentHistoryList({ customerId }: { customerId: string }) {
  const [items, setItems] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadFailed(false);
    try {
      setItems(await fetchAppointmentHistory(customerId));
    } catch {
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  }, [customerId]);

  useEffect(() => { void load(); }, [load]);

  const cancel = async (appointment: Appointment) => {
    setCancellingId(appointment.id);
    setMessage(null);
    try {
      const updated = await cancelAppointment(appointment.id);
      setItems((previous) => previous.map((item) => (item.id === updated.id ? updated : item)));
      setConfirmingId(null);
    } catch (failure) {
      // O servidor recusa fora do prazo (409) com uma mensagem própria, exibida como veio.
      setMessage(failure instanceof ApiError ? failure.message : "Não foi possível cancelar. Tente novamente.");
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) return <Text tone="muted" accessibilityLiveRegion="polite">Carregando histórico…</Text>;
  if (loadFailed) {
    return (
      <View style={{ gap: SPACING.md }}>
        <Text accessibilityRole="alert" tone="danger">Não foi possível carregar o histórico.</Text>
        <Button title="Tentar novamente" onPress={() => void load()} variant="secondary" />
      </View>
    );
  }
  if (items.length === 0) return <Text tone="muted">Você ainda não tem agendamentos.</Text>;

  return (
    <ScrollView contentContainerStyle={{ padding: SPACING.xl, gap: SPACING.md }}>
      {message ? <Text accessibilityRole="alert" tone="danger">{message}</Text> : null}
      {items.map((appointment) => (
        <Card key={appointment.id} padding="md">
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: SPACING.sm }}>
            <View style={{ flex: 1 }}>
              <Text variant="title" weight="bold">{formatDate(appointment.date)} às {appointment.time}</Text>
              <Text variant="secondary" tone="muted">{appointment.professionalName}</Text>
            </View>
            <AppointmentStatusBadge status={appointment.status} />
          </View>
          <Text style={{ marginTop: SPACING.sm }}>{appointment.services.map((service) => service.name).join(" + ")}</Text>
          <Text variant="caption" tone="muted">{appointment.totalDurationMin} min · {money(appointment.totalPrice)}</Text>
          {canCancel(appointment) ? (
            confirmingId === appointment.id ? (
              <View style={{ marginTop: SPACING.md, gap: SPACING.sm }}>
                <Text weight="semibold">Cancelar este agendamento?</Text>
                <Button title="Sim, cancelar" variant="danger" loading={cancellingId === appointment.id} onPress={() => void cancel(appointment)} fullWidth />
                <Button title="Manter agendamento" variant="secondary" onPress={() => setConfirmingId(null)} fullWidth />
              </View>
            ) : (
              <Button
                title="Cancelar agendamento"
                variant="ghost"
                onPress={() => { setMessage(null); setConfirmingId(appointment.id); }}
                accessibilityLabel={`Cancelar agendamento de ${formatDate(appointment.date)} às ${appointment.time}`}
                style={{ marginTop: SPACING.md }}
              />
            )
          ) : null}
        </Card>
      ))}
    </ScrollView>
  );
}
