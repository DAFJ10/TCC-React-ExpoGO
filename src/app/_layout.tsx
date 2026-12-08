// app/(tabs)/_layout.tsx
// Tabs do Expo Router + ThemeProvider + altura segura no celular

import { Tabs } from "expo-router";
import { Platform, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ThemeProvider, useTheme } from "../theme";

function IconeAba({
  emoji,
  label,
  focused,
}: {
  emoji: string;
  label: string;
  focused: boolean;
}) {
  const { c } = useTheme();
  return (
    <View style={estilo.iconWrapper}>
      {focused && (
        <View style={[estilo.indicador, { backgroundColor: c.tabAtivo }]} />
      )}
      <Text style={[estilo.emoji, focused && estilo.emojiFocused]}>
        {emoji}
      </Text>
      <Text
        style={[
          estilo.label,
          { color: c.tabInativo },
          focused && { color: c.tabAtivo },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

function TabBarInterno() {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const tabExtra =
    Platform.OS === "ios"
      ? Math.max(insets.bottom, 8)
      : Math.max(insets.bottom, 4);
  const tabHeight = 52 + tabExtra;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: {
          // impede a cena de crescer além da área acima da tab bar
          flex: 1,
          overflow: "hidden",
        },
        tabBarStyle: [
          estilo.tabBar,
          {
            backgroundColor: c.tabBar,
            borderTopColor: c.tabBorda,
            height: tabHeight,
            paddingBottom: tabExtra,
          },
        ],
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Mapa",
          tabBarIcon: ({ focused }) => (
            <IconeAba emoji="🗺️" label="Mapa" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="placar"
        options={{
          title: "Placar",
          tabBarIcon: ({ focused }) => (
            <IconeAba emoji="🏅" label="Placar" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="atendimento"
        options={{
          title: "Atendimento",
          tabBarIcon: ({ focused }) => (
            <IconeAba emoji="👤" label="Atendimento" focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}

export default function TabLayout() {
  return (
    <ThemeProvider>
      <TabBarInterno />
    </ThemeProvider>
  );
}

const estilo = StyleSheet.create({
  tabBar: {
    borderTopWidth: 1,
    paddingTop: 4,
  },
  iconWrapper: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 4,
    position: "relative",
    width: 70,
  },
  indicador: {
    position: "absolute",
    top: -4,
    left: "25%",
    right: "25%",
    height: 2,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
  },
  emoji: {
    fontSize: 20,
    opacity: 0.45,
  },
  emojiFocused: {
    opacity: 1,
  },
  label: {
    fontSize: 10,
    marginTop: 2,
    fontWeight: "500",
  },
});
