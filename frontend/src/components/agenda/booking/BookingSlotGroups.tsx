import React, { useState } from "react";
import { Pressable, View } from "react-native";
import type { SlotOption } from "@/service/agendaService";
import { useTheme } from "@/theme/ThemeContext";
import { Text } from "@/ui";
import { interactionStyle } from "@/ui/interaction";
import { CONTROL_HEIGHT, RADIUS, SPACING } from "@/ui/tokens";

type BookingSlot = SlotOption & {
  blockedReason?: "occupied" | "duration" | "past";
  /** Horário consumido pela duração do horário selecionado (mesma regra da prévia atual). */
  consumedBySelection?: boolean;
};

type Props = {
  slots: BookingSlot[];
  selectedTime: string | null;
  /** Recebe o horário original; o chamador decide o que fazer (mesmo handler da prévia atual). */
  onSelect: (slot: BookingSlot) => void;
};

export function BookingSlotGroups({ slots, selectedTime, onSelect }: Props) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const columns = width >= 800 ? 6 : width >= 560 ? 4 : 3;
  const itemWidth: number | `${number}%` =
    width > 0 ? Math.max(0, (width - SPACING.sm * (columns - 1)) / columns) : `${100 / columns}%`;
  const groups = [
    { label: "Manhã", slots: slots.filter((slot) => Number(slot.time.slice(0, 2)) < 12) },
    { label: "Tarde", slots: slots.filter((slot) => Number(slot.time.slice(0, 2)) >= 12 && Number(slot.time.slice(0, 2)) < 18) },
    { label: "Noite", slots: slots.filter((slot) => Number(slot.time.slice(0, 2)) >= 18) },
  ];

  return (
    <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={{ gap: SPACING.lg }}>
      {groups.map((group) => group.slots.length > 0 && (
        <View key={group.label} style={{ gap: SPACING.sm }}>
          <Text variant="secondary" weight="medium">{group.label}</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: SPACING.sm }}>
            {group.slots.map((slot) => {
              const blocked = slot.disabled || !!slot.consumedBySelection;
              const selected = selectedTime === slot.time && !slot.disabled;
              return (
                // Não usa `disabled`: o toque em horário bloqueado continua chamando o handler,
                // que exibe o aviso explicativo (ocupado, passado, duração insuficiente).
                <Pressable
                  key={slot.time}
                  accessibilityRole="button"
                  accessibilityLabel={`Horário ${slot.time}${blocked ? ", indisponível" : ""}`}
                  accessibilityState={{ selected, disabled: blocked }}
                  onPress={() => onSelect(slot)}
                  style={(state) => [{
                    width: itemWidth,
                    minHeight: CONTROL_HEIGHT.md,
                    borderRadius: RADIUS.md,
                    borderWidth: 1,
                    borderColor: selected ? colors.button : colors.borderStrong,
                    backgroundColor: selected ? colors.button : colors.surface,
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: blocked ? 0.6 : 1,
                  }, interactionStyle(state, colors.accentText)]}
                >
                  <Text variant="body" weight="semibold" style={{
                    color: blocked ? colors.textMutedSafe : selected ? colors.buttonTextSafe : colors.text,
                    textDecorationLine: blocked ? "line-through" : "none",
                  }}>{slot.time}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
}
