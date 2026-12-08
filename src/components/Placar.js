// components/Placar.js — preservado do projeto original
// Aceita pontuacao/onAlterarPontuacao externos (opcional) para integração
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

const cores = {
  vivido: {
    mais: "#2ECC71",
    menos: "#E74C3C",
    reiniciar: "#95A5A6",
  },
  pastel: {
    mais: "#A8E6CF",
    menos: "#FFAAA5",
    reiniciar: "#D3D3D3",
  },
};

export default function Placar(props) {
  const [pontuacaoInterna, definirPontuacaoInterna] = useState(0);

  // Permite uso controlado (pontuacao/onAlterarPontuacao) ou não controlado (estado interno)
  const controlado = props.pontuacao !== undefined && props.onAlterarPontuacao;
  const pontuacao = controlado ? props.pontuacao : pontuacaoInterna;

  function mais() {
    if (controlado) props.onAlterarPontuacao(pontuacao + 1);
    else definirPontuacaoInterna(pontuacaoInterna + 1);
  }

  function menos() {
    const novo = pontuacao > 0 ? pontuacao - 1 : 0;
    if (controlado) props.onAlterarPontuacao(novo);
    else definirPontuacaoInterna(novo);
  }

  function reiniciar() {
    if (controlado) props.onAlterarPontuacao(0);
    else definirPontuacaoInterna(0);
  }

  const paleta = cores[props.tema] ?? cores.vivido;

  return (
    <View style={estilo.placar}>
      <Text style={estilo.placarTitulo}>{props.titulo}</Text>
      <Text style={estilo.placarPontuacao}>{pontuacao}</Text>
      <View style={estilo.placarCampo}>
        <Pressable
          style={[estilo.botao, { backgroundColor: paleta.mais }]}
          onPress={mais}
        >
          <Text style={estilo.botaoTexto}> + </Text>
        </Pressable>
        <Pressable
          style={[estilo.botao, { backgroundColor: paleta.menos }]}
          onPress={menos}
        >
          <Text style={estilo.botaoTexto}> - </Text>
        </Pressable>
      </View>
      <Pressable
        style={[estilo.botaoReiniciar, { backgroundColor: paleta.reiniciar }]}
        onPress={reiniciar}
      >
        <Text style={estilo.botaoReiniciarTexto}> Reiniciar </Text>
      </Pressable>
    </View>
  );
}

export const estilo = StyleSheet.create({
  placar: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  placarTitulo: {
    color: "#5B8FB9",
    fontSize: 24,
    textAlign: "center",
  },
  placarPontuacao: {
    color: "#B6EADA",
    fontSize: 64,
    fontWeight: "bold",
    paddingVertical: 16,
    textAlign: "center",
  },
  placarCampo: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 16,
  },
  botao: {
    alignItems: "center",
    justifyContent: "center",
    height: 64,
    width: 64,
    borderRadius: 8,
  },
  botaoTexto: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "bold",
  },
  botaoReiniciar: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  botaoReiniciarTexto: {
    color: "#03001C",
    fontSize: 16,
    fontWeight: "bold",
  },
});
