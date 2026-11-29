import React from "react";
import { Pressable, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/theme/ThemeContext";
import { Text } from "@/ui";

type Props = {
  /** Protótipo F6: "Agendar" nas etapas 1–3 e "Confirmar" na etapa 4. */
  title?: string;
  /** Presente quando há etapa anterior: seta de voltar à esquerda do título (como no protótipo). */
  onBack?: () => void;
  backLabel?: string;
};

/** Cabeçalho único das quatro etapas do agendamento V2 (seta de voltar + título), conforme o protótipo F6. */
export function BookingStepHeader({ title = "Agendar", onBack, backLabel = "Voltar para a etapa anterior" }: Props) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 4, minHeight: 44 }}>
      {onBack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={backLabel}
          onPress={onBack}
          style={{ width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center", marginLeft: -8 }}
        >
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </Pressable>
      ) : null}
      <Text accessibilityRole="header" style={{ flex: 1, color: colors.text, fontSize: 19, fontWeight: "700" }}>{title}</Text>
    </View>
  );
}
