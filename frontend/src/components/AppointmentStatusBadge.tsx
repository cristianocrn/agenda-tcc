/*
 * ADAPTADO PARA FINS ACADÊMICOS (ver frontend/README.md).
 * Baseado em: src/components/AppointmentStatusBadge.tsx.
 * Mantida a ideia: crachá com rótulo em português e cores semânticas por status, obtidas do tema.
 * Alterações: tipos e rótulos vêm de types/appointment (apenas os estados do fluxo básico); o mapeamento de
 * cores, que no produto fica em outro módulo do tema, foi escrito aqui; removida a variação de
 * confirmação por mensagem. Não é equivalente ao componente original.
 */
import React, { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/theme/ThemeContext";
import { APPOINTMENT_STATUS_LABEL, type AppointmentStatus } from "@/types/appointment";

export type AppointmentStatusBadgeProps = {
  status: AppointmentStatus;
  /** Estilo da cápsula: "pill" (bordas arredondadas) ou "chip" (menor raio). */
  variant?: "pill" | "chip";
};

type StatusColors = { backgroundColor: string; borderColor: string; textColor: string };

export default function AppointmentStatusBadge({ status, variant = "chip" }: AppointmentStatusBadgeProps) {
  const { colors } = useTheme();
  const palette = useMemo<StatusColors>(() => {
    switch (status) {
      case "CONFIRMADO":
        return { backgroundColor: colors.primaryTint, borderColor: colors.primaryBorder, textColor: colors.accentOnSoft };
      case "CANCELADO":
      case "NAO_COMPARECEU":
        return { backgroundColor: colors.dangerTint, borderColor: colors.dangerText, textColor: colors.dangerText };
      case "CONCLUIDO":
        return { backgroundColor: colors.successTint, borderColor: colors.successText, textColor: colors.successText };
      case "AGENDADO":
      default:
        return { backgroundColor: colors.overlayButton, borderColor: colors.borderSubtle, textColor: colors.textMutedSafe };
    }
  }, [status, colors]);

  return (
    <View
      accessibilityLabel={`Status: ${APPOINTMENT_STATUS_LABEL[status]}`}
      style={[
        styles.badge,
        { backgroundColor: palette.backgroundColor, borderColor: palette.borderColor, borderRadius: variant === "pill" ? 999 : 10 },
      ]}
    >
      <Text style={[styles.label, { color: palette.textColor }]}>{APPOINTMENT_STATUS_LABEL[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 14,
  },
});
