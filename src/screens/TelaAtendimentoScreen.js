import { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Janela from "../components/Janela";
import Tela from "../components/Tela";
import {
  adicionarRegistro,
  atualizarRegistro,
  estaLogado,
  inscreverSessao,
  login,
  logout,
  obterRegistros,
  obterSessao,
} from "../data/sessionDb";
import { useTheme } from "../theme";

function NavegacaoInterna({ rotaAtiva, onNavegar }) {
  const { darkMode, toggleTheme, c } = useTheme();

  return (
    <View
      style={[
        navEstilo.nav,
        { backgroundColor: c.fundoNav, borderBottomColor: c.borda },
      ]}
    >
      <Pressable style={navEstilo.botaoTema} onPress={toggleTheme}>
        <Text style={{ fontSize: 13 }}>{darkMode ? "☀️" : "🌙"}</Text>
      </Pressable>

      <Text style={[navEstilo.coords, { color: c.subTexto }]}>
        23°33′S 46°38′W
      </Text>

      <View style={navEstilo.hero}>
        <Text style={[navEstilo.eyebrow, { color: c.subTexto }]}>
          HUB DE JOGADORES
        </Text>
        <View style={navEstilo.titleRow}>
          <View style={[navEstilo.regua, { backgroundColor: c.borda }]} />
          <Text style={[navEstilo.titulo, { color: c.textoHero }]}>
            Atendimento
          </Text>
          <View style={[navEstilo.regua, { backgroundColor: c.borda }]} />
        </View>
        <Text style={[navEstilo.subtitulo, { color: c.subTexto }]}>
          Login · cada aparelho com pontuação própria
        </Text>
      </View>

      <View style={[navEstilo.abas, { borderTopColor: c.borda }]}>
        {["Conta", "Log de players", "Player"].map((rota) => (
          <Pressable
            key={rota}
            style={navEstilo.aba}
            onPress={() => onNavegar(rota)}
          >
            <Text
              style={[
                navEstilo.abaTexto,
                { color: c.subTexto },
                rotaAtiva === rota && [
                  navEstilo.abaTextoAtivo,
                  { color: c.textoHero },
                ],
              ]}
            >
              {rota}
            </Text>
            {rotaAtiva === rota && (
              <View
                style={[
                  navEstilo.abaIndicador,
                  { backgroundColor: c.textoHero },
                ]}
              />
            )}
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const navEstilo = StyleSheet.create({
  nav: {
    borderBottomWidth: 1.5,
    position: "relative",
  },
  botaoTema: {
    position: "absolute",
    top: 8,
    left: 14,
    padding: 6,
    zIndex: 10,
  },
  coords: {
    position: "absolute",
    top: 10,
    right: 14,
    fontSize: 8,
    opacity: 0.45,
    letterSpacing: 1,
  },
  hero: {
    paddingTop: 20,
    paddingBottom: 14,
    paddingHorizontal: 20,
    alignItems: "center",
    gap: 4,
  },
  eyebrow: {
    fontSize: 9,
    letterSpacing: 3,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    width: "100%",
    maxWidth: 280,
  },
  regua: {
    flex: 1,
    height: 1,
    opacity: 0.6,
  },
  titulo: {
    fontSize: 26,
    fontWeight: "700",
    lineHeight: 30,
  },
  subtitulo: {
    fontSize: 10,
    letterSpacing: 1.5,
    marginTop: 2,
  },
  abas: {
    flexDirection: "row",
    borderTopWidth: 1,
  },
  aba: {
    flex: 1,
    paddingVertical: 11,
    alignItems: "center",
    position: "relative",
  },
  abaTexto: {
    fontSize: 13,
    letterSpacing: 0.5,
  },
  abaTextoAtivo: {
    fontWeight: "600",
  },
  abaIndicador: {
    position: "absolute",
    bottom: 0,
    left: "20%",
    right: "20%",
    height: 2,
    borderRadius: 2,
  },
});

function TelaLogPlayers({
  registros,
  onSelecionar,
  personagemSelecionado,
  onEntrada,
  onSaida,
}) {
  const { darkMode, c } = useTheme();

  return (
    <Tela>
      <StatusBar
        barStyle={darkMode ? "light-content" : "dark-content"}
        backgroundColor={c.fundoNav}
      />

      {registros.length > 0 ? (
        <Janela>
          <View style={clinEstilo.secRow}>
            <Text style={[clinEstilo.secLabel, { color: c.subTexto }]}>
              Log de players
            </Text>
            <View style={[clinEstilo.secRule, { backgroundColor: c.borda }]} />
          </View>

          {registros.map((r) => (
            <Pressable
              key={r.id}
              onPress={() => onSelecionar(r)}
              style={[
                clinEstilo.apptCard,
                { backgroundColor: c.cardFundo },
                personagemSelecionado?.id === r.id && {
                  backgroundColor: c.cardSelecionado,
                },
              ]}
            >
              <View
                style={[clinEstilo.apptAccent, { backgroundColor: c.accent }]}
              />

              <View style={clinEstilo.apptTimeCol}>
                <Text style={[clinEstilo.apptTime, { color: c.textoHero }]}>
                  {r.horario}
                </Text>
              </View>

              <View
                style={[clinEstilo.apptSep, { backgroundColor: c.borda }]}
              />

              <View style={clinEstilo.apptInfo}>
                <Text style={[clinEstilo.apptNome, { color: c.textoHero }]}>
                  {r.nome}
                </Text>
                <Text style={[clinEstilo.apptCat, { color: c.subTexto }]}>
                  {r.categoria}
                </Text>
                <View
                  style={[
                    clinEstilo.badge,
                    r.status === "conectado"
                      ? {
                          backgroundColor: c.badgeOnFbg,
                          borderColor: c.badgeOnBrd,
                        }
                      : r.status === "desconectado"
                        ? {
                            backgroundColor: c.badgeOffFbg,
                            borderColor: c.badgeOffBrd,
                          }
                        : {
                            backgroundColor: c.badgeWaitFbg,
                            borderColor: c.badgeWaitBrd,
                          },
                  ]}
                >
                  <Text
                    style={[
                      clinEstilo.badgeText,
                      r.status === "conectado"
                        ? { color: c.badgeOnTxt }
                        : r.status === "desconectado"
                          ? { color: c.badgeOffTxt }
                          : { color: c.badgeWaitTxt },
                    ]}
                  >
                    {r.status === "conectado"
                      ? "● Conectado"
                      : r.status === "desconectado"
                        ? "○ Desconectado"
                        : "◌ Aguardando"}
                  </Text>
                </View>
              </View>
            </Pressable>
          ))}
        </Janela>
      ) : (
        <Janela>
          <View style={clinEstilo.empty}>
            <Text style={[clinEstilo.emptyTitle, { color: c.textoHero }]}>
              Nenhum player no log
            </Text>
            <Text style={[clinEstilo.emptyText, { color: c.subTexto }]}>
              Registre um player na aba Player para começar.
            </Text>
          </View>
        </Janela>
      )}

      {personagemSelecionado && (
        <Janela>
          <View style={clinEstilo.secRow}>
            <Text style={[clinEstilo.secLabel, { color: c.subTexto }]}>
              Player selecionado
            </Text>
            <View style={[clinEstilo.secRule, { backgroundColor: c.borda }]} />
          </View>
          <Text style={[clinEstilo.selNome, { color: c.textoHero }]}>
            {personagemSelecionado.nome}
          </Text>
          <Text style={[clinEstilo.selInfo, { color: c.subTexto }]}>
            {personagemSelecionado.categoria} · Entrada:{" "}
            {personagemSelecionado.horario}
          </Text>
          <View style={clinEstilo.selBotoes}>
            {personagemSelecionado.status === "desconectado" && (
              <Pressable
                style={[
                  clinEstilo.btnEntrada,
                  {
                    borderColor: c.textoHero,
                    backgroundColor: darkMode
                      ? "rgba(226,236,216,0.1)"
                      : "rgba(75,89,69,0.1)",
                  },
                ]}
                onPress={() => onEntrada(personagemSelecionado.id)}
              >
                <Text
                  style={[clinEstilo.btnEntradaTexto, { color: c.textoHero }]}
                >
                  ▶ Simular entrada
                </Text>
              </Pressable>
            )}
            {(personagemSelecionado.status === "conectado" ||
              personagemSelecionado.status === "aguardando") && (
              <Pressable
                style={[
                  clinEstilo.btnSaida,
                  {
                    borderColor: c.accent,
                    backgroundColor: darkMode
                      ? "rgba(224,159,91,0.1)"
                      : "rgba(164,114,81,0.08)",
                  },
                ]}
                onPress={() => onSaida(personagemSelecionado.id)}
              >
                <Text style={[clinEstilo.btnSaidaTexto, { color: c.accent }]}>
                  ■ Simular saída
                </Text>
              </Pressable>
            )}
          </View>
        </Janela>
      )}
    </Tela>
  );
}

const clinEstilo = StyleSheet.create({
  secRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  secLabel: {
    fontSize: 9,
    letterSpacing: 2.5,
    textTransform: "uppercase",
  },
  secRule: {
    flex: 1,
    height: 1,
  },
  apptCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    position: "relative",
    paddingLeft: 4,
    marginBottom: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  apptAccent: {
    position: "absolute",
    left: -4,
    top: 4,
    bottom: 4,
    width: 3,
    borderRadius: 3,
  },
  apptTimeCol: {
    minWidth: 44,
    alignItems: "center",
    paddingTop: 2,
  },
  apptTime: {
    fontSize: 15,
    fontWeight: "600",
  },
  apptSep: {
    width: 1,
    alignSelf: "stretch",
  },
  apptInfo: {
    flex: 1,
  },
  apptNome: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 2,
  },
  apptCat: {
    fontSize: 11,
    marginBottom: 6,
  },
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 9,
    paddingVertical: 2,
    borderRadius: 20,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: "500",
  },
  empty: {
    alignItems: "center",
    paddingVertical: 16,
  },
  emptyTitle: {
    fontSize: 15,
    marginBottom: 6,
    fontWeight: "600",
  },
  emptyText: {
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
  },
  selNome: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
  },
  selInfo: {
    fontSize: 12,
    marginBottom: 12,
  },
  selBotoes: {
    flexDirection: "row",
    gap: 10,
  },
  btnEntrada: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  btnEntradaTexto: {
    fontSize: 12,
    fontWeight: "700",
  },
  btnSaida: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  btnSaidaTexto: {
    fontSize: 12,
    fontWeight: "700",
  },
});

function TelaPlayer({ onRegistrar, onIrLog }) {
  const [formulario, definirFormulario] = useState({
    nome: "",
    horario: "",
    categoria: "",
  });
  const { darkMode, c } = useTheme();

  function salvarFormulario() {
    if (!formulario.nome.trim()) {
      Alert.alert("Atenção", "Informe o nome do player.");
      return;
    }
    const agora = new Date();
    const horarioGerado =
      formulario.horario.trim() ||
      `${agora.getHours().toString().padStart(2, "0")}:${agora
        .getMinutes()
        .toString()
        .padStart(2, "0")}`;

    onRegistrar({
      id: Date.now(),
      nome: formulario.nome.trim(),
      horario: horarioGerado,
      categoria: formulario.categoria.trim() || "Exploração",
      status: "aguardando",
    });

    definirFormulario({ nome: "", horario: "", categoria: "" });
    Alert.alert("Sucesso", "Player registrado no log!", [
      { text: "Ver no log", onPress: onIrLog },
      { text: "OK" },
    ]);
  }

  return (
    <Tela>
      <StatusBar
        barStyle={darkMode ? "light-content" : "dark-content"}
        backgroundColor={c.fundoNav}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
        keyboardVerticalOffset={24}
      >
        <Janela>
          <View style={pacEstilo.formHeading}>
            <View
              style={[pacEstilo.headingRule, { backgroundColor: c.borda }]}
            />
            <Text style={[pacEstilo.formTitulo, { color: c.textoHero }]}>
              Cadastro de player
            </Text>
            <View
              style={[pacEstilo.headingRule, { backgroundColor: c.borda }]}
            />
          </View>

          <View style={pacEstilo.grupo}>
            <View style={pacEstilo.labelRow}>
              <View
                style={[pacEstilo.labelDot, { backgroundColor: c.accent }]}
              />
              <Text style={[pacEstilo.label, { color: c.subTexto }]}>
                Nome Completo
              </Text>
            </View>
            <TextInput
              style={[
                pacEstilo.input,
                {
                  backgroundColor: c.inputFundo,
                  color: c.inputTexto,
                  borderColor: c.borda,
                },
                formulario.nome && { borderColor: c.accent },
              ]}
              value={formulario.nome}
              onChangeText={(v) =>
                definirFormulario({ ...formulario, nome: v })
              }
              placeholder="Nome do player"
              placeholderTextColor={darkMode ? "#687D60" : "#66785F99"}
            />
          </View>

          <View style={pacEstilo.grupo}>
            <View style={pacEstilo.labelRow}>
              <View
                style={[pacEstilo.labelDot, { backgroundColor: c.accent }]}
              />
              <Text style={[pacEstilo.label, { color: c.subTexto }]}>
                Horário
              </Text>
            </View>
            <TextInput
              style={[
                pacEstilo.input,
                {
                  backgroundColor: c.inputFundo,
                  color: c.inputTexto,
                  borderColor: c.borda,
                },
                formulario.horario && { borderColor: c.accent },
              ]}
              value={formulario.horario}
              onChangeText={(v) =>
                definirFormulario({ ...formulario, horario: v })
              }
              placeholder="Ex: 09:30 (ou deixe vazio para usar agora)"
              placeholderTextColor={darkMode ? "#687D60" : "#66785F99"}
            />
          </View>

          <View style={pacEstilo.grupo}>
            <View style={pacEstilo.labelRow}>
              <View
                style={[pacEstilo.labelDot, { backgroundColor: c.accent }]}
              />
              <Text style={[pacEstilo.label, { color: c.subTexto }]}>
                Categoria
              </Text>
            </View>
            <TextInput
              style={[
                pacEstilo.input,
                {
                  backgroundColor: c.inputFundo,
                  color: c.inputTexto,
                  borderColor: c.borda,
                },
                formulario.categoria && { borderColor: c.accent },
              ]}
              value={formulario.categoria}
              onChangeText={(v) =>
                definirFormulario({ ...formulario, categoria: v })
              }
              placeholder="Ex: Exploração"
              placeholderTextColor={darkMode ? "#687D60" : "#66785F99"}
            />
          </View>

          <View style={pacEstilo.divisor}>
            <View
              style={[pacEstilo.divisorRule, { backgroundColor: c.borda }]}
            />
            <Text style={[pacEstilo.divisorStar, { color: c.accent }]}>
              ✦ ✦ ✦
            </Text>
            <View
              style={[pacEstilo.divisorRule, { backgroundColor: c.borda }]}
            />
          </View>

          <Pressable
            style={({ pressed }) => [
              pacEstilo.btn,
              { backgroundColor: c.accent },
              pressed && pacEstilo.btnPressed,
            ]}
            onPress={salvarFormulario}
          >
            <Text style={[pacEstilo.btnTexto, { color: "#161B14" }]}>
              Registrar player
            </Text>
          </Pressable>
        </Janela>

        <Text style={[pacEstilo.hint, { color: c.subTexto }]}>
          Preencha os dados e registre o player para que o registro apareça no
          Log de players.
        </Text>
      </KeyboardAvoidingView>
    </Tela>
  );
}

const pacEstilo = StyleSheet.create({
  formHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 18,
  },
  headingRule: {
    flex: 1,
    height: 1,
  },
  formTitulo: {
    fontSize: 15,
    fontWeight: "600",
  },
  grupo: {
    marginBottom: 13,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 5,
  },
  labelDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    opacity: 0.85,
  },
  label: {
    fontSize: 9.5,
    fontWeight: "600",
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 7,
    paddingHorizontal: 13,
    paddingVertical: 10,
    fontSize: 14,
  },
  divisor: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginVertical: 14,
    opacity: 0.5,
  },
  divisorRule: {
    flex: 1,
    height: 1,
  },
  divisorStar: {
    fontSize: 10,
    letterSpacing: 5,
  },
  btn: {
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.28,
    shadowRadius: 6,
    elevation: 4,
  },
  btnPressed: {
    transform: [{ scale: 0.98 }],
  },
  btnTexto: {
    fontSize: 14,
    letterSpacing: 1,
    fontWeight: "700",
  },
  hint: {
    fontSize: 11,
    textAlign: "center",
    lineHeight: 17,
    paddingHorizontal: 24,
    paddingTop: 8,
  },
});

function TelaConta({ sessao, onLoginOk }) {
  const [nome, definirNome] = useState(sessao?.nome || "");
  const [carregando, definirCarregando] = useState(false);
  const { darkMode, c } = useTheme();

  async function entrar() {
    if (!nome.trim()) {
      Alert.alert("Login", "Digite um nome de jogador.");
      return;
    }
    definirCarregando(true);
    try {
      const s = await login(nome.trim());
      onLoginOk?.(s);
      Alert.alert(
        "Conectado",
        s.servidorOnline
          ? `Olá, ${s.nome}! Sua pontuação fica só nesta conta/aparelho.`
          : `Olá, ${s.nome}! Servidor offline — progresso só neste dispositivo por enquanto.`,
      );
    } catch (e) {
      Alert.alert("Erro no login", e.message || String(e));
    } finally {
      definirCarregando(false);
    }
  }

  async function sair() {
    await logout();
    definirNome("");
    onLoginOk?.(obterSessao());
  }

  if (sessao?.logado) {
    return (
      <Tela>
        <Janela>
          <Text style={[pacEstilo.formTitulo, { color: c.textoHero }]}>
            Conta ativa
          </Text>
          <Text
            style={[
              pacEstilo.hint,
              { color: c.subTexto, textAlign: "left", paddingHorizontal: 0 },
            ]}
          >
            Jogador: {sessao.nome}
          </Text>
          <Text
            style={[
              pacEstilo.hint,
              { color: c.subTexto, textAlign: "left", paddingHorizontal: 0 },
            ]}
          >
            Pontos nesta sessão: {sessao.pontosExploracao}
          </Text>
          <Text
            style={[
              pacEstilo.hint,
              { color: c.subTexto, textAlign: "left", paddingHorizontal: 0 },
            ]}
          >
            Id: {sessao.userId}
          </Text>
          <Text
            style={[
              pacEstilo.hint,
              { color: c.eyebrow, textAlign: "left", paddingHorizontal: 0 },
            ]}
          >
            {sessao.servidorOnline
              ? "Sincronizado com o servidor"
              : "Modo offline (servidor não alcançado)"}
          </Text>
          <Pressable
            style={[
              pacEstilo.btn,
              { backgroundColor: c.accent, marginTop: 16 },
            ]}
            onPress={sair}
          >
            <Text style={[pacEstilo.btnTexto, { color: "#161B14" }]}>
              Sair da conta
            </Text>
          </Pressable>
        </Janela>
        <Text style={[pacEstilo.hint, { color: c.subTexto }]}>
          Celular e computador são contas diferentes — cada um tem sua
          pontuação.
        </Text>
      </Tela>
    );
  }

  return (
    <Tela>
      <Janela>
        <Text style={[pacEstilo.formTitulo, { color: c.textoHero }]}>
          Entrar
        </Text>
        <Text
          style={[
            pacEstilo.hint,
            {
              color: c.subTexto,
              textAlign: "left",
              paddingHorizontal: 0,
              marginBottom: 12,
            },
          ]}
        >
          Obrigatório para pontuar no mapa. Cada aparelho mantém progresso
          separado.
        </Text>
        <View style={pacEstilo.grupo}>
          <Text style={[pacEstilo.label, { color: c.subTexto }]}>
            Nome do jogador
          </Text>
          <TextInput
            style={[
              pacEstilo.input,
              {
                backgroundColor: c.inputFundo,
                color: c.inputTexto,
                borderColor: c.borda,
              },
            ]}
            value={nome}
            onChangeText={definirNome}
            placeholder="Ex: Ana, Bruno…"
            placeholderTextColor={darkMode ? "#687D60" : "#66785F99"}
            autoCapitalize="words"
          />
        </View>
        <Pressable
          style={[
            pacEstilo.btn,
            { backgroundColor: c.accent, opacity: carregando ? 0.6 : 1 },
          ]}
          onPress={entrar}
          disabled={carregando}
        >
          <Text style={[pacEstilo.btnTexto, { color: "#161B14" }]}>
            {carregando ? "Entrando…" : "Entrar"}
          </Text>
        </Pressable>
      </Janela>
    </Tela>
  );
}

export default function TelaAtendimentoScreen() {
  const [rotaAtiva, definirRota] = useState("Conta");
  const [sessao, definirSessao] = useState(() => obterSessao());
  const [registros, definirRegistros] = useState(() => obterRegistros());
  const [personagemSelecionado, definirPersonagem] = useState(null);
  const { c } = useTheme();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    return inscreverSessao((snap) => {
      definirSessao(snap);
      definirRegistros(snap.registros);
      definirPersonagem((prev) => {
        if (!prev) return null;
        const atual = snap.registros.find((r) => r.id === prev.id);
        return atual ? { ...atual } : null;
      });
    });
  }, []);

  function exigirLogin() {
    if (estaLogado()) return true;
    Alert.alert("Login necessário", "Entre na aba Conta antes de continuar.");
    definirRota("Conta");
    return false;
  }

  function handleRegistrar(novoRegistro) {
    if (!exigirLogin()) return;
    adicionarRegistro(novoRegistro);
  }

  function handleSelecionar(r) {
    definirPersonagem((prev) => (prev?.id === r.id ? null : r));
  }

  function handleEntrada(id) {
    if (!exigirLogin()) return;
    const agora = new Date();
    const horario = `${agora.getHours().toString().padStart(2, "0")}:${agora
      .getMinutes()
      .toString()
      .padStart(2, "0")}`;
    atualizarRegistro(id, { status: "conectado", horario });
    Alert.alert("Player conectado", `Entrada registrada às ${horario}`);
  }

  function handleSaida(id) {
    if (!exigirLogin()) return;
    atualizarRegistro(id, { status: "desconectado" });
    Alert.alert("Player desconectado", "Status atualizado no log.");
  }

  return (
    <View
      style={{
        flex: 1,
        minHeight: 0,
        overflow: "hidden",
        backgroundColor: c.fundoTela || c.fundoGeral,
        paddingTop: insets.top,
      }}
    >
      <NavegacaoInterna rotaAtiva={rotaAtiva} onNavegar={definirRota} />

      <View style={{ flex: 1, minHeight: 0 }}>
        {rotaAtiva === "Conta" ? (
          <TelaConta sessao={sessao} onLoginOk={definirSessao} />
        ) : !sessao.logado ? (
          <Tela>
            <Janela>
              <Text style={[pacEstilo.formTitulo, { color: c.textoHero }]}>
                Faça login
              </Text>
              <Text style={[pacEstilo.hint, { color: c.subTexto }]}>
                Use a aba Conta para entrar. Assim celular e PC não misturam
                pontuação.
              </Text>
              <Pressable
                style={[pacEstilo.btn, { backgroundColor: c.accent }]}
                onPress={() => definirRota("Conta")}
              >
                <Text style={[pacEstilo.btnTexto, { color: "#161B14" }]}>
                  Ir para Conta
                </Text>
              </Pressable>
            </Janela>
          </Tela>
        ) : rotaAtiva === "Log de players" ? (
          <TelaLogPlayers
            registros={registros}
            onSelecionar={handleSelecionar}
            personagemSelecionado={personagemSelecionado}
            onEntrada={handleEntrada}
            onSaida={handleSaida}
          />
        ) : (
          <TelaPlayer
            onRegistrar={handleRegistrar}
            onIrLog={() => definirRota("Log de players")}
          />
        )}
      </View>
    </View>
  );
}
