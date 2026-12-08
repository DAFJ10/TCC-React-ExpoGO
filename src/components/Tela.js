// components/Tela.js — preservado do projeto original de Atendimento
import { ScrollView } from "react-native";

export default function Tela(props) {
  return (
    <ScrollView
      style={{ backgroundColor: "#F2E8D0" }}
      contentContainerStyle={{ paddingBottom: 32 }}
    >
      {props.children}
    </ScrollView>
  );
}
