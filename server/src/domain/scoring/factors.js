// Cada fator devolve um `ratio` entre 0 e 1; o motor converte em pontos por `maxPoints`.
// Para mudar o peso de um critério basta alterar `maxPoints`; para um critério novo, um objeto novo.

const percent = (value) => Math.round(value * 100);

const punctuality = {
  id: "punctuality",
  label: "Pontualidade de recebimentos",
  maxPoints: 350,
  evaluate({ settled, paid }) {
    const onTime = paid.filter((i) => i.paidAt && new Date(i.paidAt) <= new Date(i.dueDate));
    const ratio = settled.length > 0 ? onTime.length / settled.length : 0.5;
    return {
      ratio,
      positive: ratio >= 0.7,
      detail: `${onTime.length} de ${settled.length} cobranças liquidadas em dia (${percent(ratio)}%)`,
    };
  },
};

const recurringRevenue = {
  id: "recurring-revenue",
  label: "Participação de receita recorrente (Pix Automático)",
  maxPoints: 200,
  evaluate({ invoices }) {
    const ratio = invoices.length > 0 ? invoices.filter((i) => Boolean(i.recurring)).length / invoices.length : 0;
    return {
      ratio,
      positive: ratio >= 0.4,
      detail: `${percent(ratio)}% das cobranças são assinaturas recorrentes`,
    };
  },
};

const revenueStability = {
  id: "revenue-stability",
  label: "Estabilidade de faturamento mensal",
  maxPoints: 200,
  evaluate({ monthlyNet }) {
    if (monthlyNet.length < 2) {
      return { ratio: 0.5, positive: false, detail: "Histórico insuficiente para medir consistência" };
    }
    const avg = monthlyNet.reduce((a, b) => a + b, 0) / monthlyNet.length;
    const variance = monthlyNet.reduce((acc, v) => acc + (v - avg) ** 2, 0) / monthlyNet.length;
    const coefficientOfVariation = avg > 0 ? Math.sqrt(variance) / avg : 1;
    const ratio = Math.max(0, 1 - coefficientOfVariation);
    return {
      ratio,
      positive: ratio >= 0.6,
      detail: `Variação de receita mensal de ${percent(coefficientOfVariation)}% entre os últimos ${monthlyNet.length} meses`,
    };
  },
};

const involuntaryChurn = {
  id: "involuntary-churn",
  label: "Falhas de cobrança (churn involuntário)",
  maxPoints: 150,
  evaluate({ settled, failed }) {
    const failureRate = settled.length > 0 ? failed.length / settled.length : 0;
    return {
      ratio: 1 - failureRate,
      positive: failureRate <= 0.1,
      detail:
        failed.length === 0
          ? "Nenhuma falha de cobrança registada no período"
          : `${failed.length} ${failed.length === 1 ? "cobrança falhou" : "cobranças falharam"} por inadimplência técnica ou método expirado`,
    };
  },
};

const receivablesVolume = {
  id: "receivables-volume",
  label: "Volume médio de recebíveis líquidos",
  maxPoints: 100,
  evaluate({ avgMonthlyNet }) {
    const ratio = (Math.log10(Math.max(1, avgMonthlyNet / 1000)) * 25) / 100;
    const reais = (avgMonthlyNet / 100).toLocaleString("pt-BR", { maximumFractionDigits: 0 });
    return {
      ratio,
      positive: avgMonthlyNet > 500000,
      detail: `Média líquida mensal aproximada de R$ ${reais}`,
    };
  },
};

const DEFAULT_FACTORS = [punctuality, recurringRevenue, revenueStability, involuntaryChurn, receivablesVolume];

module.exports = { DEFAULT_FACTORS };
