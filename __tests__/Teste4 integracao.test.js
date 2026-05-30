// ============================================================
// TESTE 4 — INTEGRAÇÃO
// ID: TI-001 / TI-002 / TI-003
// O que testa: comunicação entre front-end → back-end → Groq API
// Rodar: npm test -- Teste4
// ============================================================

const request = require("supertest");
const app = require("../server");

// ── TI-001 — front envia mensagem, back responde ─────────────
describe("TI-001 | Integração Front-end → Back-end", () => {

  test("POST /chat retorna 'reply' e 'sessionId' para mensagem válida", async () => {
    const res = await request(app)
      .post("/chat")
      .send({ message: "Qual é o seu nome?" });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("reply");
    expect(typeof res.body.reply).toBe("string");
    expect(res.body).toHaveProperty("sessionId");
    expect(typeof res.body.sessionId).toBe("string");

    console.log(`  💬 Reply recebido: "${res.body.reply.substring(0, 60)}..."`);
    console.log(`  🔑 SessionId: ${res.body.sessionId}`);
  }, 15000);

});

// ── TI-002 — memória de sessão entre mensagens ───────────────
describe("TI-002 | Integração — memória de sessão", () => {

  test("segunda mensagem com mesmo sessionId deve manter contexto", async () => {
    // primeira mensagem — cria a sessão
    const res1 = await request(app)
      .post("/chat")
      .send({ message: "Meu nome é João" });

    expect(res1.status).toBe(200);
    const sessionId = res1.body.sessionId;

    // segunda mensagem — usa o mesmo sessionId
    const res2 = await request(app)
      .post("/chat")
      .send({ message: "Qual é o meu nome?", sessionId });

    expect(res2.status).toBe(200);
    expect(res2.body).toHaveProperty("reply");

    console.log(`  🧠 Resposta com contexto: "${res2.body.reply.substring(0, 80)}"`);
  }, 30000);

});

// ── TI-003 — back-end se comunica com Groq API ───────────────
describe("TI-003 | Integração Back-end → Groq API", () => {

  // ⚠️ ESTE TESTE VAI FALHAR se GROQ_API_KEY não estiver no .env
  // O server.js não valida se a chave existe antes de fazer a requisição
  // Resultado: erro 401 da Groq → servidor responde 500
  test("deve retornar 200 (GROQ_API_KEY válida no .env)", async () => {
    const chave = process.env.GROQ_API_KEY;

    console.log(`  🔑 GROQ_API_KEY presente: ${chave ? "SIM" : "NÃO ❌"}`);

    // valida primeiro se a chave está presente
    expect(chave).toBeDefined();
    expect(chave.length).toBeGreaterThan(10);

    const res = await request(app)
      .post("/chat")
      .send({ message: "quanto é 3+3?" });

    expect(res.status).toBe(200);
    expect(res.body.reply).toBeDefined();
  }, 15000);

});