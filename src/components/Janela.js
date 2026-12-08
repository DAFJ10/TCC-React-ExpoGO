/**
 * Card/janela de conteúdo — altura limitada ao espaço disponível.
 */
import { StyleSheet, View } from "react-native";
import { useTheme } from "../theme";

export default function Janela({ children, style }) {
  const { c } = useTheme();

  return (
    <View
      style={[
        styles.janela,
        {
          backgroundColor: c.cardFundo || c.painelFundo || "#1E241B",
          borderColor: c.borda || c.painelBrd || "#3D4A37",
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  janela: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
    maxWidth: "100%",
  },
});
