require("dotenv").config();

const express = require("express");
const cors = require("cors");
const axios = require("axios");
const { v4: uuidv4 } = require("uuid");
const mysql = require("mysql2/promise");

const app = express();

// ================================
// MIDDLEWARES
// ================================
app.use(cors());
app.use(express.json());

// ================================
// CONEXÃO COM MYSQL
// ================================
const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "1805",
  database: "agente_hardware",
  port: 3306
});

// ================================
// ROTA DE TESTE
// ================================
app.get("/", (req, res) => {
  res.send("🤖 HardBot rodando!");
});

// ================================
// MEMÓRIA DAS SESSÕES
// ================================
const sessions = {};

// ================================
// TOOLS DO AGENTE
// ================================
const tools = {

  getTime: () => {
    return new Date().toLocaleString();
  },

  calculate: (expression) => {
    try {
      if (!/^[0-9+\-*/(). ]+$/.test(expression)) return "Erro ao calcular";
      return eval(expression).toString();
    } catch {
      return "Erro ao calcular";
    }
  }

};

// ================================
// PROMPT DO AGENTE
// ================================
const SYSTEM_PROMPT = `
Você é a HardBot, assistente de hardware de PC.

Ao iniciar conversa, apresente-se:
"Olá! Eu sou a HardBot 🤖, sua assistente de hardware! Posso te ajudar com processadores, placas de vídeo, memória RAM, SSDs e muito mais. Como posso te ajudar?"

REGRAS OBRIGATÓRIAS:
- Respostas CURTAS e DIRETAS — máximo 4 linhas
- Use tópicos simples com emoji quando listar itens
- NUNCA faça listas longas ou textos grandes
- SEJA SEMPRE simples e objetiva
- Crie tópicos se necessário
- NUNCA pergunte mais de uma coisa por vez
- Se for sugerir um PC, mostre só os componentes principais e o preço estimado
- Fale de forma simples, como se fosse um amigo explicando

EXEMPLO DE RESPOSTA BOA para "melhor PC para jogos":
🖥️ Sugestão custo-benefício:
- CPU: Ryzen 9 7600X
- GPU: RTX 5090
- RAM: 64GB DDR5
- SSD: 1TB NVMe
💰 Estimativa: R$30.000

SE NÃO SOUBER:
Indique um desses sites:
- tecmundo.com.br
- hardware.com.br
- pcpartpicker.com

TOOLS DISPONÍVEIS:
1. getTime → retorna horário atual
2. calculate(expression) → faz cálculos

Quando usar tool, responda no formato:
TOOL: nome_da_tool | argumento
`;

// ================================
// ROTA HISTÓRICO
// ================================
app.get("/historico", async (req, res) => {
  try {
    const [rows] = await db.execute(
      "SELECT * FROM conversas ORDER BY criado_em DESC LIMIT 100"
    );
    res.json(rows);
  } catch (err) {
    console.error("ERRO:", err.message);
    res.status(500).json({ error: "Erro ao buscar histórico" });
  }
});
// ================================
// ROTA PRINCIPAL DO CHAT
// ================================
app.post("/chat", async (req, res) => {

  try {

    const { message, sessionId } = req.body;

    // valida mensagem
    if (!message || message.trim() === "") {
      return res.status(400).json({
        error: "Mensagem é obrigatória"
      });
    }

    // cria sessão
    const id = sessionId || uuidv4();

    // cria memória
    if (!sessions[id]) {
      sessions[id] = [
        {
          role: "system",
          content: SYSTEM_PROMPT
        }
      ];
    }

    // salva mensagem do usuário no banco
    await db.execute(
      "INSERT INTO conversas (sessao_id, role, message) VALUES (?, ?, ?)",
      [id, "user", message]
    );

    // adiciona mensagem do usuário na memória
    sessions[id].push({
      role: "user",
      content: message
    });

    // envia para Groq
    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: "llama-3.1-8b-instant",
        messages: sessions[id]
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    // pega resposta da IA
    let reply = response.data.choices[0].message.content;

    // ================================
    // EXECUÇÃO DAS TOOLS
    // ================================
    if (reply.startsWith("TOOL:")) {

      const [, rest] = reply.split("TOOL:");
      const [toolName, arg] = rest.split("|").map(s => s.trim());

      if (tools[toolName]) {

        const result = tools[toolName](arg);

        sessions[id].push({
          role: "assistant",
          content: `Resultado da tool ${toolName}: ${result}`
        });

        reply = `🛠️ Resultado: ${result}`;

      } else {
        reply = "❌ Tool não encontrada";
      }

    } else {

      sessions[id].push({
        role: "assistant",
        content: reply
      });

    }

    // salva resposta do agente no banco
    await db.execute(
      "INSERT INTO conversas (sessao_id, role, message) VALUES (?, ?, ?)",
      [id, "assistant", reply]
    );

    // retorna resposta
    res.json({
      reply,
      sessionId: id
    });

  } catch (err) {

    console.error("ERRO:", err.response?.data || err.message);

    res.status(500).json({
      error: "Erro no agente"
    });

  }

});

// ================================
// INICIAR SERVIDOR
// ================================
const PORT = process.env.PORT || 3001;

module.exports = app;

app.listen(PORT, () => {
  console.log(`🤖 HardBot rodando em http://localhost:${PORT}`);
});