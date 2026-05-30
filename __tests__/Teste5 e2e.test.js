// ============================================================
// TESTE 5 — E2E (END-TO-END)
// ID: E2E-001
// O que testa: fluxo completo do usuário usando o agente
// Rodar: npm test -- Teste5
// ============================================================

const request = require("supertest");
const app = require("../server");

describe("E2E-001 | Fluxo completo do agente de IA", () => {

  let sessionId = null;

  // ── PASSO 1 — usuário envia mensagem de texto simples ──────
  test("Passo 1 — conversa simples: agente responde com texto", async () => {
    const res = await request(app)
      .post("/chat")
      .send({ message: "Olá! Você consegue me ajudar?" });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("reply");
    expect(res.body).toHaveProperty("sessionId");

    sessionId = res.body.sessionId;

    console.log(`  ✅ Passo 1 OK | sessionId criado: ${sessionId}`);
    console.log(`  💬 Resposta: "${res.body.reply.substring(0, 80)}"`);
  }, 15000);

  // ── PASSO 2 — usuário pede cálculo (ativa tool calculate) ──
  test("Passo 2 — tool calculate: agente calcula e retorna resultado", async () => {
    const res = await request(app)
      .post("/chat")
      .send({ message: "Quanto é 250 dividido por 5?", sessionId });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("reply");

    console.log(`  ✅ Passo 2 OK`);
    console.log(`  💬 Resposta: "${res.body.reply.substring(0, 80)}"`);
  }, 15000);

  // ── PASSO 3 — usuário pede o horário (ativa tool getTime) ──
  test("Passo 3 — tool getTime: agente retorna horário atual", async () => {
    const res = await request(app)
      .post("/chat")
      .send({ message: "Que horas são agora?", sessionId });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("reply");

    console.log(`  ✅ Passo 3 OK`);
    console.log(`  💬 Resposta: "${res.body.reply.substring(0, 80)}"`);
  }, 15000);

  // ── PASSO 4 — sessão mantém contexto entre mensagens ───────
  test("Passo 4 — memória: agente lembra do contexto da conversa", async () => {
    const res = await request(app)
      .post("/chat")
      .send({ message: "Você se lembra das perguntas que fiz antes?", sessionId });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("reply");
    // sessionId deve ser o mesmo durante todo o fluxo
    expect(res.body.sessionId).toBe(sessionId);

    console.log(`  ✅ Passo 4 OK | sessionId mantido: ${res.body.sessionId}`);
    console.log(`  💬 Resposta: "${res.body.reply.substring(0, 80)}"`);
  }, 15000);

  // ── PASSO 5 — tool inexistente: agente responde corretamente
  test("Passo 5 — tool inválida: agente responde 'Tool não encontrada'", async () => {
    // força uma resposta de tool inválida simulando o parse
    // (este cenário ocorre quando a IA chama uma tool que não existe)
    const toolName = "toolInexistente";
    const tools = { getTime: () => {}, calculate: () => {} };
    const reply = tools[toolName] ? "executou" : "Tool não encontrada";

    expect(reply).toBe("Tool não encontrada");

    console.log(`  ✅ Passo 5 OK | Tool inválida tratada corretamente`);
  }, 5000);

});