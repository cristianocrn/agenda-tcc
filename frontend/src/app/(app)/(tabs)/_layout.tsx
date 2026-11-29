/*
 * ADAPTADO PARA FINS ACADÊMICOS (ver frontend/README.md).
 * Baseado em: src/app/(app)/(tabs)/_layout.tsx (roteamento por arquivos do Expo Router).
 * Mantida a estrutura de abas do cliente (Home, Agenda, Histórico, Perfil). Removidas a leitura da sessão e a
 * ocultação de abas por perfil, a aba de planos e a barra inferior própria do produto (no original,
 * `tabBar` devolve nulo e a navegação é feita por um componente próprio).
 */
import { Tabs } from "expo-router";
import React from "react";

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="agenda" options={{ title: "Agenda" }} />
      <Tabs.Screen name="historico" options={{ title: "Histórico" }} />
      <Tabs.Screen name="profile" options={{ title: "Perfil" }} />
    </Tabs>
  );
}
