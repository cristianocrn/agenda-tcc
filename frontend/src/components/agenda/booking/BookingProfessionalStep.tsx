/*
 * ADAPTADO PARA FINS ACADÊMICOS (ver frontend/README.md).
 * Baseado em: src/components/agenda/booking/BookingProfessionalStep.tsx.
 * Alterações: o avatar usa o componente Image do React Native (no produto, AuthImage), o tipo
 * Professional vem de types/professional e a função formatDaysCompact, que no produto fica em outro
 * componente, foi escrita aqui. O restante é igual ao original.
 */
import React, { useState } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { EmptyState } from "@/components/states";
import { useTheme } from "@/theme/ThemeContext";
import type { Professional, Weekday } from "@/types/professional";
import type { Service } from "@/types/service";
import { Button, Card, Steps, Text } from "@/ui";
import type { Step } from "@/ui";
import { interactionStyle } from "@/ui/interaction";
import { RADIUS, SPACING, TOUCH_TARGET } from "@/ui/tokens";
import { BookingStepHeader } from "./BookingStepHeader";
import { BookingStickyFooter } from "./BookingStickyFooter";
import { effectiveServicesTotal } from "./bookingTotals";

type Props = {
  professionals: Professional[];
  services?: Service[];
  onBack?: () => void;
  selectedProfessionalId?: string | null;
  onSelect: (professional: Professional) => void;
  onCancel: () => void;
  stepStates: Step[];
  /** N2: por que a lista está vazia. "none" = nenhum profissional atende todos os serviços; "error" = não foi possível verificar. */
  emptyReason?: "none" | "error" | null;
  /** Volta à etapa de serviços preservando a seleção (só quando há para onde voltar). */
  onChangeServices?: () => void;
  onRetry?: () => void;
  retrying?: boolean;
};

const WEEKDAY_SHORT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
/** Lista os dias de atendimento de forma compacta, por exemplo "Seg, Qua, Sex". */
const formatDaysCompact = (days: Weekday[] = []) => [...new Set(days)].sort().map((day) => WEEKDAY_SHORT[day]).join(", ");

const initialsOf = (name: string) => name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("");
/** O adaptador devolve este texto quando a API não informa especialidade: não é uma informação útil para o cliente. */
const usefulSpecialty = (value?: string | null) => (value && !/^sem especialidade$/i.test(value.trim()) ? value : null);

function ProfessionalAvatar({ image, name }: { image?: string; name: string }) {
  const { colors } = useTheme();
  const [failed, setFailed] = useState(false);
  return image && !failed ? (
    <Image source={{ uri: image }} onError={() => setFailed(true)} resizeMode="cover" style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: colors.surfaceElevated }} />
  ) : (
    <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: colors.accentSoft, alignItems: "center", justifyContent: "center" }}>
      <Text style={{ color: colors.accentOnSoft, fontSize: 14, fontWeight: "700" }}>{initialsOf(name) || "?"}</Text>
    </View>
  );
}

export function BookingProfessionalStep({ professionals, services = [], onBack, selectedProfessionalId, onSelect, onCancel, stepStates, emptyReason, onChangeServices, onRetry, retrying }: Props) {
  const { colors } = useTheme();
  const duration = services.reduce((sum, service) => sum + service.durationMin, 0);
  const total = effectiveServicesTotal(services);
  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: SPACING.xl, paddingBottom: SPACING.lg }}>
        <BookingStepHeader onBack={onBack} backLabel="Voltar para os serviços" />
        <Steps steps={stepStates} />
        {services.length > 0 ? (
          <Card padding="md" style={{ marginTop: SPACING.md, marginBottom: SPACING.lg }}>
            <Text variant="caption" tone="muted">Serviço</Text>
            <Text variant="title" weight="bold">{services.map((service) => service.name).join(" + ")} · {duration} min · R$ {total.toFixed(2).replace(".", ",")}</Text>
          </Card>
        ) : null}
        <Text variant="title" weight="bold" style={{ marginBottom: SPACING.md }}>Profissionais</Text>
        {professionals.length === 0 ? (
          retrying ? (
            <View accessibilityRole="progressbar" accessibilityLabel="Verificando profissionais" accessibilityLiveRegion="polite" style={{ alignItems: "center", gap: SPACING.md, padding: SPACING.xl }}>
              <ActivityIndicator color={colors.accentText} />
              <Text variant="secondary" tone="muted">Verificando profissionais…</Text>
            </View>
          ) : emptyReason === "none" ? (
            <EmptyState
              testID="booking-professionals-none"
              icon="people-outline"
              title="Nenhum profissional atende todos os serviços escolhidos"
              message="Cada profissional realiza apenas alguns serviços. Volte e altere a seleção para continuar; os serviços escolhidos continuam salvos até você alterá-los."
              actionLabel={onChangeServices ? "Alterar serviços" : undefined}
              onAction={onChangeServices}
            />
          ) : emptyReason === "error" ? (
            <EmptyState
              testID="booking-professionals-error"
              icon="alert-circle-outline"
              title="Não foi possível verificar os profissionais"
              message="Não conseguimos consultar os serviços dos profissionais agora. Isso não significa que a combinação esteja indisponível."
              actionLabel={onRetry ? "Tentar novamente" : undefined}
              onAction={onRetry}
            />
          ) : (
            <EmptyState icon="people-outline" title="Nenhum profissional disponível." />
          )
        ) : (
          <Card padding={0}>
            {professionals.map((professional, index) => {
              const days = professional.workingDays?.some((day) => day >= 0 && day <= 6) ? formatDaysCompact(professional.workingDays) : null;
              const specialty = usefulSpecialty(professional.specialty);
              const label = [professional.name, specialty, days ? `atende em ${days}` : null].filter(Boolean).join(", ");
              const selected = selectedProfessionalId != null && professional.id === selectedProfessionalId;
              return (
                <Pressable key={professional.id} onPress={() => onSelect(professional)} accessibilityRole="button" accessibilityLabel={label} accessibilityState={selectedProfessionalId != null ? { selected } : undefined}
                  style={(state) => [{ minHeight: TOUCH_TARGET, flexDirection: "row", alignItems: "center", gap: SPACING.md, padding: SPACING.md, borderRadius: RADIUS.lg, borderTopWidth: index ? 1 : 0, borderColor: colors.borderSubtle }, selected && { borderWidth: 1, borderColor: colors.primary, backgroundColor: colors.primaryTint }, interactionStyle(state as typeof state & { hovered?: boolean; focused?: boolean }, colors.button)]}>
                  <ProfessionalAvatar image={professional.image} name={professional.name} />
                  <View style={{ flex: 1 }}>
                    <Text variant="title" weight="bold">{professional.name}</Text>
                    {specialty ? <Text variant="secondary" tone="muted">{specialty}</Text> : null}
                    {days ? <Text variant="caption" tone="muted">{days}</Text> : null}
                  </View>
                  <Ionicons name={selected ? "checkmark" : "chevron-forward"} size={20} color={selected ? colors.primary : colors.textMuted} />
                </Pressable>
              );
            })}
          </Card>
        )}
      </ScrollView>
      <BookingStickyFooter><Button title="Cancelar" onPress={onCancel} variant="secondary" fullWidth /></BookingStickyFooter>
    </View>
  );
}
