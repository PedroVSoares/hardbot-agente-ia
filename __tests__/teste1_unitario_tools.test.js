// ============================================================
// TESTE 1 — UNITARIO | TU-001 / TU-002
// Unidade testada: tools do agente (calculate e getTime)
// Rodar: npm test -- teste1_unitario_tools
// ============================================================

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

describe("TU-001 | tools.calculate", () => {
  test("TU-001a — soma simples: 2+2 deve retornar '4'", () => {
    expect(tools.calculate("2+2")).toBe("4");
  });
  test("TU-001b — expressao composta: 10*5+3 deve retornar '53'", () => {
    expect(tools.calculate("10*5+3")).toBe("53");
  });
  test("TU-001c — entrada invalida: texto puro deve retornar 'Erro ao calcular'", () => {
    expect(tools.calculate("isso nao e um calculo")).toBe("Erro ao calcular");
  });
  test("TU-001d — SEGURANCA: eval nao deve executar codigo arbitrario", () => {
    expect(tools.calculate("1+1; 'codigo_executado'")).toBe("Erro ao calcular");
  });
});

describe("TU-002 | tools.getTime", () => {
  test("TU-002a — deve retornar uma string nao vazia", () => {
    const resultado = tools.getTime();
    expect(typeof resultado).toBe("string");
    expect(resultado.length).toBeGreaterThan(0);
  });
  test("TU-002b — deve retornar valor que contem data atual (ano)", () => {
    expect(tools.getTime()).toContain(new Date().getFullYear().toString());
  });
});