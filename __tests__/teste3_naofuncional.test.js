// ============================================================
// TESTE 3 — NÃO FUNCIONAL
// ID: TNF-001 / TNF-002
// O que avalia: qualidade, segurança e confiabilidade da API
// Rodar: npm test -- teste3_naofuncional
// ============================================================

const request = require("supertest");
const app = require("../server");

// ── TNF-001 — tempo de resposta ──────────────────────────────
describe("TNF-001 | Tempo de resposta da rota /chat", () => {

  test("deve responder em menos de 10 segundos para mensagem válida", async () => {
    const inicio = Date.now();

    const res = await request(app)
      .post("/chat")
      .send({ message: "quanto é 5+5?" });

    const duracao = Date.now() - inicio;

    console.log(`  ⏱️  Tempo de resposta: ${duracao}ms`);

    expect(res.status).toBe(200);
    expect(duracao).toBeLessThan(10000);
  }, 15000);

});

// ── TNF-002 — segurança: porta sem fallback ──────────────────
describe("TNF-002 | Segurança e confiabilidade da configuração", () => {

  // ⚠️ ESTE TESTE VAI FALHAR — bug proposital do professor
  // app.listen(process.env.PORT) sem fallback
  // Se PORT não estiver no .env → servidor sobe em porta undefined
  // A porta 3001 usada no App.tsx nunca seria alcançada
  test("servidor deve ter PORT com valor numérico definido", () => {
    const porta = process.env.PORT;

    console.log(`  🔌 process.env.PORT = "${porta}"`);

    // valida que PORT existe e é número válido
    expect(porta).toBeDefined();
    expect(Number(porta)).not.toBeNaN();
    expect(Number(porta)).toBeGreaterThan(0);
  });

  test("PORT do servidor deve bater com a porta esperada pelo front-end (3001)", () => {
    const porta = Number(process.env.PORT);

    console.log(`  🔌 Porta do servidor: ${porta} | Porta do front-end: 3001`);

    // ⚠️ Vai falhar se .env tiver PORT=3000 (padrão comum)
    // App.tsx hardcoded em http://localhost:3001
    expect(porta).toBe(3001);
  });

});