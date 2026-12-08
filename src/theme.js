// Tema unificado — fundos próximos nos dois modos (sem salto bege ↔ preto)
import { createContext, useContext, useMemo, useState } from "react";

/** Superfícies compartilhadas (atendimento, cards, nav) */
const superficie = {
  fundoGeral: "#222922",
  fundoTela: "#1F261E",
  fundoNav: "#2A3329",
  fundoCabecalho: "#2A3329",
  cardFundo: "#2C352B",
  painelFundo: "#2C352B",
  inputFundo: "#1A2019",
  borda: "#3D4A37",
  tabBar: "#1F261E",
  tabBorda: "#3D4A37",
};

export const paleta = {
  escuro: {
    ...superficie,
    // cards um pouco mais fechados no escuro
    cardFundo: "#252E21",
    painelFundo: "#252E21",
    textoHero: "#E2ECD8",
    titulo: "#E2ECD8",
    subTexto: "#9AB091",
    bordaCabecalho: "#3D4A37",
    accent: "#E09F5B",
    eyebrow: "#E09F5B",
    cardSelecionado: "rgba(224,159,91,0.12)",
    inputTexto: "#E2ECD8",
    badgeOnFbg: "rgba(145,172,143,0.15)",
    badgeOnBrd: "rgba(145,172,143,0.3)",
    badgeOnTxt: "#A3C49B",
    badgeOffFbg: "rgba(164,114,81,0.15)",
    badgeOffBrd: "rgba(164,114,81,0.3)",
    badgeOffTxt: "#D49C75",
    badgeWaitFbg: "rgba(224,159,91,0.15)",
    badgeWaitBrd: "rgba(224,159,91,0.3)",
    badgeWaitTxt: "#E09F5B",
    botaoFundo: "rgba(30,36,27,0.9)",
    botaoBrd: "#3D4A37",
    painelBrd: "#3D4A37",
    textoPainel: "#E2ECD8",
    coordenadasBg: "rgba(226,236,216,0.08)",
    coordenadasBrd: "#3D4A37",
    coordenadasTxt: "#E09F5B",
    tabAtivo: "#E09F5B",
    tabInativo: "#9AB091",
  },
  claro: {
    ...superficie,
    // mesmo tom de fundo; cards só um pouco mais claros
    cardFundo: "#323C30",
    painelFundo: "#323C30",
    textoHero: "#E8F0E2",
    titulo: "#E8F0E2",
    subTexto: "#A8BAA0",
    bordaCabecalho: "#4A5744",
    accent: "#E09F5B",
    eyebrow: "#E09F5B",
    cardSelecionado: "rgba(224,159,91,0.14)",
    inputTexto: "#E8F0E2",
    badgeOnFbg: "rgba(145,172,143,0.18)",
    badgeOnBrd: "rgba(145,172,143,0.35)",
    badgeOnTxt: "#B5CDB0",
    badgeOffFbg: "rgba(164,114,81,0.15)",
    badgeOffBrd: "rgba(164,114,81,0.3)",
    badgeOffTxt: "#D49C75",
    badgeWaitFbg: "rgba(224,159,91,0.15)",
    badgeWaitBrd: "rgba(224,159,91,0.3)",
    badgeWaitTxt: "#E09F5B",
    botaoFundo: "rgba(50,60,48,0.95)",
    botaoBrd: "#4A5744",
    painelBrd: "#4A5744",
    textoPainel: "#E8F0E2",
    coordenadasBg: "rgba(226,236,216,0.1)",
    coordenadasBrd: "#4A5744",
    coordenadasTxt: "#E09F5B",
    tabAtivo: "#E09F5B",
    tabInativo: "#A8BAA0",
  },
};

const ThemeContext = createContext({
  darkMode: true,
  toggleTheme: () => {},
  c: paleta.escuro,
});

export function ThemeProvider({ children }) {
  const [darkMode, setDarkMode] = useState(true);
  const value = useMemo(
    () => ({
      darkMode,
      toggleTheme: () => setDarkMode((v) => !v),
      c: darkMode ? paleta.escuro : paleta.claro,
    }),
    [darkMode],
  );
  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
