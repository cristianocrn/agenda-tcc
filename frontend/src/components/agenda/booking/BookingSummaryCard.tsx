/*
 * ADAPTADO PARA FINS ACADÊMICOS (ver frontend/README.md).
 * Baseado em: src/components/agenda/booking/BookingSummaryCard.tsx.
 * Única alteração: o tipo Service vem de types/service (no produto, de types/home). O restante é igual ao original.
 */
import React from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "@/theme/ThemeContext";
import type { Service } from "@/types/service";
import { Card, SPACING, Text } from "@/ui";

type BookingSummaryCardProps = {
  services: { service: Service; hasPromotion: boolean }[];
  hasPromotion: boolean;
  totalServicePrice: number;
  totalPromotionalPrice: number;
  savings: number;
  dateLabel: string | null;
  selectedTime: string | null;
  serviceDurationMinutes: number;
  requiredSlotsLabel: string;
  unitName: string | null;
};

export function BookingSummaryCard({
  services, hasPromotion, totalServicePrice, totalPromotionalPrice, savings,
  dateLabel, selectedTime, serviceDurationMinutes, requiredSlotsLabel, unitName,
}: BookingSummaryCardProps) {
  const { colors } = useTheme();
  return (
    <Card padding="lg" style={[styles.summaryCard, { backgroundColor: colors.surfaceAlt, borderColor: colors.primaryBorder }]}>
      <View style={styles.summaryHeader}>
        <Text style={[styles.serviceName, { color: colors.text }]} numberOfLines={services.length === 1 ? 1 : undefined}>
          {services.length === 1
            ? services[0]!.service.name
            : `${services.length} serviços selecionados`}
        </Text>
    
        <View style={{ alignItems: "flex-end" }}>
          {hasPromotion && (
            <Text style={{ color: colors.textMuted, fontSize: 12, textDecorationLine: "line-through" }}>
              R$ {Number(totalServicePrice).toFixed(2).replace(".", ",")}
            </Text>
          )}
          <Text style={[styles.priceText, { color: colors.primary }]}>
            R$ {Number(hasPromotion ? totalPromotionalPrice : totalServicePrice).toFixed(2).replace(".", ",")}
          </Text>
        </View>
      </View>
    
      {hasPromotion && (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4 }}>
          <View style={{ backgroundColor: colors.primary, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 }}>
            <Text style={{ color: colors.buttonText, fontSize: 11, fontWeight: "700" }}>Promoção</Text>
          </View>
          <Text style={{ color: colors.primary, fontSize: 12, fontWeight: "600" }}>
            Você economiza R$ {Number(savings).toFixed(2).replace(".", ",")}
          </Text>
        </View>
      )}
    
      {services.length > 1 && services.map(({ service: s, hasPromotion: sHasPromo }) => {
        return sHasPromo ? (
          <Text key={s.id} style={[styles.summaryText, { color: colors.textMutedAlt }]} numberOfLines={1}>
            {"• "}{s.name}{" — "}
            <Text style={{ textDecorationLine: "line-through" }}>
              {"R$ "}{Number(s.price ?? 0).toFixed(2).replace(".", ",")}
            </Text>
            {" "}
            <Text style={{ color: colors.primary, fontWeight: "600" }}>
              {"R$ "}{Number(s.promotionalPrice).toFixed(2).replace(".", ",")}
            </Text>
          </Text>
        ) : (
          <Text key={s.id} style={[styles.summaryText, { color: colors.textMutedAlt }]} numberOfLines={1}>
            {"• "}{s.name}{" — R$ "}{Number(s.price ?? 0).toFixed(2).replace(".", ",")}
          </Text>
        );
      })}
    
      {dateLabel && (
        <Text style={[styles.summaryText, { color: colors.textMutedAlt }]}>
          Data: {dateLabel}
        </Text>
      )}
    
      {selectedTime && (
        <Text style={[styles.summaryText, { color: colors.textMutedAlt }]}>Horário: {selectedTime}</Text>
      )}
    
      <Text style={[styles.summaryText, { color: colors.textMutedAlt }]}>
        Duração: {serviceDurationMinutes} min ({requiredSlotsLabel})
      </Text>
    
      {unitName !== null ? (
        <Text style={[styles.summaryText, { color: colors.textMutedAlt }]} numberOfLines={1}>
          Barbearia: {unitName}
        </Text>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  summaryCard: {
    width: "100%",
    marginTop: 22,
    borderRadius: 18,
  },

  summaryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: SPACING.md,
    marginBottom: 14,
  },

  serviceName: {
    flex: 1,
    fontSize: 15,
    fontWeight: "800",
  },

  priceText: {
    fontSize: 15,
    fontWeight: "800",
  },

  summaryText: {
    fontSize: 14,
    marginBottom: SPACING.xs,
  },

});
