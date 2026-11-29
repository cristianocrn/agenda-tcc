/*
 * ADAPTADO PARA FINS ACADÊMICOS (ver frontend/README.md).
 * Baseado em: src/components/agenda/booking/BookingServiceStep.tsx.
 * Única alteração: a miniatura do serviço usa o componente Image do React Native em lugar do componente
 * de imagem autenticada do produto (AuthImage). O restante é igual ao original.
 */
import React, { useState } from "react";
import { Image, Pressable, ScrollView, View, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { EmptyState, LoadingState } from "@/components/states";
import { useTheme } from "@/theme/ThemeContext";
import type { Service } from "@/types/service";
import { Button, Card, Chip, Steps, Text, TextField } from "@/ui";
import type { Step } from "@/ui";
import { interactionStyle } from "@/ui/interaction";
import { RADIUS, SPACING, TOUCH_TARGET } from "@/ui/tokens";
import { BookingStepHeader } from "./BookingStepHeader";
import { BookingStickyFooter } from "./BookingStickyFooter";

type Props = {
  services: Service[];
  selectedIds: Set<string>;
  onToggle: (service: Service) => void;
  loading: boolean;
  professionalName?: string | null;
  categories?: { id: string | number; name: string }[];
  selectedCount: number;
  totalDuration: number;
  totalPrice: number;
  continueLabel: string;
  continueDisabled: boolean;
  stepStates: Step[];
  onContinue: () => void;
  onCancel: () => void;
  /** Volta à etapa anterior (profissional, no fluxo "profissional primeiro"). */
  onBack?: () => void;
  backLabel?: string;
};

/** Miniatura só quando a imagem carrega: sem foto (ou foto indisponível) o cartão não mostra um quadrado vazio, como no protótipo. */
function ServiceThumb({ uri }: { uri: string }) {
  const { colors } = useTheme();
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return <Image source={{ uri }} onError={() => setFailed(true)} style={{ width: 48, height: 48, borderRadius: RADIUS.md, backgroundColor: colors.surfaceElevated }} resizeMode="cover" />;
}

const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const money = (value: number) => `R$ ${value.toFixed(2).replace(".", ",")}`;

export function BookingServiceStep({
  services, selectedIds, onToggle, loading, professionalName, categories,
  selectedCount, totalDuration, totalPrice, continueLabel, continueDisabled,
  stepStates, onContinue, onCancel, onBack, backLabel = "Voltar",
}: Props) {
  const { colors } = useTheme();
  const { width: windowWidth } = useWindowDimensions();
  // Colunas pela largura do PAINEL (no desktop o painel tem 520 px; a janela larga gerava 4 colunas e quebrava o nome).
  const [panelWidth, setPanelWidth] = useState(0);
  const width = panelWidth || windowWidth;
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const columns = width >= 1000 ? 4 : width >= 700 ? 3 : width >= 480 ? 2 : 1;
  const filtered = services.filter((service) =>
    normalize(service.name).includes(normalize(search)) &&
    (categoryId === null || service.categoryId === categoryId)
  );
  const hasFilter = !!search.trim() || categoryId !== null;

  return (
    <View style={{ flex: 1 }} onLayout={(e) => setPanelWidth(Math.round(e.nativeEvent.layout.width))}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: SPACING.xl, paddingBottom: SPACING.lg }}>
        <BookingStepHeader onBack={onBack} backLabel={backLabel} />
        <Steps steps={stepStates} />
        {professionalName ? (
          <Card padding="md" style={{ marginTop: SPACING.md }}>
            <Text variant="caption" tone="muted">Profissional</Text>
            <Text variant="title" weight="bold">{professionalName}</Text>
          </Card>
        ) : null}
        <TextField label="Buscar serviço" hideLabel placeholder="Buscar serviço" leftIcon="search" value={search} onChangeText={setSearch} containerStyle={{ marginTop: SPACING.lg }} />
        {categories && categories.length > 0 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: SPACING.sm, paddingVertical: SPACING.md }} accessibilityLabel="Filtrar serviços por categoria">
            <Chip label="Todos" selected={categoryId === null} onPress={() => setCategoryId(null)} />
            {categories.map((category) => (
              <Chip key={String(category.id)} label={category.name} selected={categoryId === String(category.id)} onPress={() => setCategoryId(String(category.id))} />
            ))}
          </ScrollView>
        ) : <View style={{ height: SPACING.md }} />}
        {loading ? <LoadingState label="Carregando serviços…" /> : services.length === 0 && !hasFilter ? (
          <EmptyState icon="cut-outline" title="Nenhum serviço disponível" message={professionalName ? "Nenhum serviço disponível para este profissional no momento." : "Nenhum serviço disponível no momento."} />
        ) : filtered.length === 0 ? (
          <EmptyState icon="search-outline" title="Nenhum serviço encontrado." actionLabel="Limpar busca e filtros" onAction={() => { setSearch(""); setCategoryId(null); }} />
        ) : (
          <View style={{ flexDirection: "row", flexWrap: "wrap", marginHorizontal: -SPACING.sm }}>
            {filtered.map((service) => {
              const selected = selectedIds.has(service.id);
              const hasPromo = typeof service.promotionalPrice === "number" && service.promotionalPrice > 0 && service.promotionalPrice < service.price;
              const price = hasPromo ? service.promotionalPrice as number : service.price;
              const promotion = hasPromo ? (service.promotionName?.trim() || "Promoção") : null;
              return (
                <Pressable key={service.id} onPress={() => onToggle(service)} accessibilityRole="checkbox" accessibilityState={{ checked: selected }} accessibilityLabel={`${service.name}, ${service.durationMin} min, ${money(price)}${promotion ? `, ${promotion}` : ""}, ${selected ? "selecionado" : "não selecionado"}`}
                  style={(state) => [{ width: `${100 / columns}%`, minHeight: TOUCH_TARGET, paddingHorizontal: SPACING.sm, paddingBottom: SPACING.md }, interactionStyle(state as typeof state & { hovered?: boolean; focused?: boolean }, colors.button)]}>
                  <Card style={{ flex: 1, borderWidth: selected ? 2 : 1, borderColor: selected ? colors.button : colors.border, backgroundColor: selected ? colors.primaryTint : colors.surface }} padding="md">
                    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: SPACING.sm }}>
                      {service.image ? <ServiceThumb uri={service.image} /> : null}
                      <View style={{ flex: 1 }}><Text variant="title" weight="bold">{service.name}</Text></View>
                      {selected ? <Ionicons name="checkmark-circle" size={22} color={colors.button} /> : null}
                    </View>
                    <Text variant="caption" tone="muted" style={{ marginTop: SPACING.xs }}>{service.durationMin} min</Text>
                    {hasPromo ? <Text variant="secondary" tone="muted" style={{ textDecorationLine: "line-through", marginTop: SPACING.xs }}>{money(service.price)}</Text> : null}
                    <Text variant="title" weight="bold" style={{ marginTop: SPACING.xs }}>{money(price)}</Text>
                    {promotion ? <Text variant="caption" tone="muted">{promotion}</Text> : null}
                  </Card>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>
      <BookingStickyFooter>
        {selectedCount > 0 ? <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: SPACING.sm }}>
          <Text variant="secondary" tone="muted">{selectedCount} {selectedCount === 1 ? "serviço" : "serviços"} • {totalDuration} min</Text>
          <Text variant="title" weight="bold">{money(totalPrice)}</Text>
        </View> : null}
        <View style={{ gap: SPACING.sm }}>
          <Button title={continueLabel} onPress={onContinue} disabled={continueDisabled} fullWidth size="lg" />
          <Button title="Cancelar" onPress={onCancel} variant="secondary" fullWidth />
        </View>
      </BookingStickyFooter>
    </View>
  );
}
