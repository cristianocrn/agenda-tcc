import React, { useEffect, useRef } from "react";
import { Pressable, ScrollView, View, useWindowDimensions } from "react-native";
import { Text, SPACING, TOUCH_TARGET } from "@/ui";
import { interactionStyle } from "@/ui/interaction";
import { useTheme } from "@/theme/ThemeContext";

type Props = {
  days: Date[];
  selectedDate: Date | null;
  isDisabled: (date: Date) => boolean;
  onSelect: (date: Date) => void;
  monthLabel: string;
  onOpenMonth: () => void;
};

const dateKey = (date: Date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

export function BookingDayStrip({ days, selectedDate, isDisabled, onSelect, monthLabel, onOpenMonth }: Props) {
  const { colors } = useTheme();
  const scrollRef = useRef<ScrollView>(null);
  const positions = useRef<Record<string, number>>({});
  const selectedKey = selectedDate ? dateKey(selectedDate) : null;

  useEffect(() => {
    if (selectedKey && positions.current[selectedKey] !== undefined) {
      scrollRef.current?.scrollTo({ x: positions.current[selectedKey], animated: true });
    }
  }, [selectedKey]);

  // Mantém o dia selecionado visível quando a largura da janela muda (rotação/redimensionamento).
  const { width: windowWidth } = useWindowDimensions();
  useEffect(() => {
    const id = setTimeout(() => {
      if (selectedKey && positions.current[selectedKey] !== undefined) {
        scrollRef.current?.scrollTo({ x: positions.current[selectedKey], animated: false });
      }
    }, 120);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [windowWidth]);

  return (
    <View style={{ gap: SPACING.sm }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: SPACING.sm }}>
        <Text variant="title">{monthLabel}</Text>
        <Pressable accessibilityRole="button" onPress={onOpenMonth} style={(state) => [
          { minHeight: TOUCH_TARGET, justifyContent: "center" }, interactionStyle(state, colors.accentText),
        ]}>
          <Text variant="secondary" weight="semibold" tone="accent">Ver mês</Text>
        </Pressable>
      </View>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: SPACING.sm, padding: 2 }}
      >
        {days.map((day) => {
          const key = dateKey(day);
          const selected = key === selectedKey;
          const disabled = isDisabled(day);
          const month = day.toLocaleDateString("pt-BR", { month: "long" });
          const label = `${month.charAt(0).toLocaleUpperCase("pt-BR")}${month.slice(1)} ${day.getFullYear()}`;
          const weekday = day.toLocaleDateString("pt-BR", { weekday: "short" }).replace(/\./g, "").toLocaleUpperCase("pt-BR");
          return (
            <Pressable key={key} onLayout={(event) => {
              positions.current[key] = event.nativeEvent.layout.x;
              if (selected) scrollRef.current?.scrollTo({ x: event.nativeEvent.layout.x, animated: false });
            }} onPress={() => onSelect(day)} disabled={disabled} accessibilityRole="button"
              accessibilityLabel={`Dia ${day.getDate()}, ${label}`} accessibilityState={{ selected, disabled }}
              style={(state) => [{ minWidth: 52, height: 62, borderRadius: 14, borderWidth: 1,
                borderColor: selected ? colors.button : colors.borderStrong,
                backgroundColor: selected ? colors.button : colors.surface,
                alignItems: "center", justifyContent: "center", gap: 2,
              }, interactionStyle(state, colors.accentText), disabled && { opacity: 0.45 }]}>
              <Text variant="caption" weight="semibold" style={{ fontSize: 10.5, color: selected ? colors.buttonTextSafe : colors.textMutedSafe }}>{weekday}</Text>
              <Text weight="bold" style={{ fontSize: 18, color: selected ? colors.buttonTextSafe : colors.text }}>{day.getDate()}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
