import { ROI_SCENARIOS } from "data/project-results";
import { createProfitByAttempt, financialOutcome, maxProfitableCost, parseAttemptCost, summarizeCuts } from "utils/roi";

const base = ROI_SCENARIOS[1];

test("preserva o ROI de referência do cenário base", () => {
  expect(financialOutcome(20000, base).roiPct).toBeCloseTo(171.31, 2);
});

test("retorna o maior custo em centavos que mantém lucro no volume escolhido", () => {
  expect(maxProfitableCost(financialOutcome(20000, base), base.fixedCost)).toBe(11.70);
  expect(financialOutcome(20000, { ...base, costPerAttempt: 11.70 }).profit).toBeCloseTo(183.37, 2);
  expect(financialOutcome(20000, { ...base, costPerAttempt: 11.71 }).profit).toBeCloseTo(-16.63, 2);
});

test("exclui o preço de equilíbrio e mantém zero quando só esse custo dá lucro", () => {
  expect(maxProfitableCost({ calls: 4, margin: 11 }, 10)).toBe(0.24);
  expect(maxProfitableCost({ calls: 4, margin: 10.01 }, 10)).toBe(0);
  expect(maxProfitableCost({ calls: 4, margin: 10 }, 10)).toBeNull();
  expect(maxProfitableCost({ calls: 0, margin: 0 }, 10)).toBeNull();
});

test("distingue o maior volume lucrativo do corte de maior lucro", () => {
  const cuts = createProfitByAttempt({ ...base, costPerAttempt: 11.71 });
  const { bestCut, lastProfitableCut } = summarizeCuts(cuts);
  expect(bestCut.calls).toBeLessThan(lastProfitableCut.calls);
  expect(lastProfitableCut.profit).toBeGreaterThan(0);
  expect(cuts[lastProfitableCut.calls + 1].profit).toBeLessThanOrEqual(0);
});

test("escolhe zero ligações quando todos os cortes positivos dão prejuízo", () => {
  const cuts = createProfitByAttempt({ ...base, costPerAttempt: 100 });
  const { bestCut, breakEven, lastProfitableCut } = summarizeCuts(cuts);
  expect(bestCut.calls).toBe(0);
  expect(breakEven).toBeNull();
  expect(lastProfitableCut).toBeNull();
});

test.each([
  ["0", 0], ["11,70", 11.7], ["11.70", 11.7], ["", null], ["-1", null], ["1,001", null],
  ["1e2", null], ["1,", null], ["90071992547409,71", null], ["9007199254,74", null],
])(
  "interpreta o custo informado %p",
  (input, expected) => expect(parseAttemptCost(input)).toBe(expected),
);
