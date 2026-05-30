// ============================================================
// TESTE 2 — FUNCIONAL | TF-002 / TF-003
// Rota testada: POST /chat
// O que valida: comportamento da rota com entradas inválidas
// Rodar: npm test -- teste2_funcional_chat
// ============================================================

const request = require("supertest");
const app = require("../server");

describe("TF | Rota POST /chat", () => {

  test("TF-002 — Body sem message deve retornar 400", async () => {
    const res = await request(app).post("/chat").send({});
    expect(res.status).toBe(400);
  });

  test("TF-003 — message vazio deve retornar 400", async () => {
    const res = await request(app).post("/chat").send({ message: "" });
    expect(res.status).toBe(400);
  });

});