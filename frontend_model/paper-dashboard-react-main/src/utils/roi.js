import rankingScores from "data/test-ranking-scores.json";
import { MODEL_RESULTS } from "data/project-results";

const CUSTOMERS_PER_TEST_ROW = 5;
const scorePrefix = [0];
rankingScores.forEach((score) => {
  scorePrefix.push(scorePrefix[scorePrefix.length - 1] + score);
});

export function expectedInterested(calls, ranked = true) {
  const amount = Math.max(0, Math.min(MODEL_RESULTS.callCapacity, Math.floor(calls)));
  if (!ranked) return (amount * MODEL_RESULTS.positiveRatePct) / 100;

  const completeRows = Math.floor(amount / CUSTOMERS_PER_TEST_ROW);
  const remainingCalls = amount % CUSTOMERS_PER_TEST_ROW;
  const total = scorePrefix[Math.min(completeRows, rankingScores.length)] * CUSTOMERS_PER_TEST_ROW;
  const nextScore = rankingScores[completeRows] || 0;
  return total + nextScore * remainingCalls;
}

export function financialOutcome(calls, scenario, ranked = true) {
  const amount = Math.max(0, Math.min(MODEL_RESULTS.callCapacity, Math.floor(calls)));
  if (!amount) {
    return {
      calls: 0,
      expectedInterested: 0,
      reachedInterested: 0,
      incrementalPolicies: 0,
      revenue: 0,
      margin: 0,
      campaignCost: 0,
      profit: 0,
      roiPct: null,
    };
  }

  const interested = expectedInterested(amount, ranked);
  const otherCustomers = amount - interested;
  const interestedEmissionLift =
    scenario.emissionWithInterest - scenario.emissionWithoutContactInterest;
  const otherEmissionLift = scenario.emissionWithOther - scenario.emissionWithoutContactOther;
  const incrementalPolicies =
    scenario.reach *
    (interested * interestedEmissionLift + otherCustomers * otherEmissionLift);
  const revenue = incrementalPolicies * scenario.revenuePerPolicy;
  const margin = incrementalPolicies * scenario.marginPerPolicy;
  const campaignCost = amount * scenario.costPerAttempt + scenario.fixedCost;
  const profit = margin - campaignCost;

  return {
    calls: amount,
    expectedInterested: interested,
    reachedInterested: interested * scenario.reach,
    incrementalPolicies,
    revenue,
    margin,
    campaignCost,
    profit,
    roiPct: (profit / campaignCost) * 100,
  };
}

export function createProfitByAttempt(scenario) {
  let previous = financialOutcome(0, scenario);
  const cuts = [{ ...previous, marginalMargin: null, marginalProfit: null }];
  for (let calls = 1; calls <= MODEL_RESULTS.callCapacity; calls += 1) {
    const current = financialOutcome(calls, scenario);
    const marginalMargin = current.margin - previous.margin;
    cuts.push({ ...current, marginalMargin, marginalProfit: marginalMargin - scenario.costPerAttempt });
    previous = current;
  }
  return cuts;
}

export function parseAttemptCost(input) {
  const value = input.trim();
  if (!/^\d+(?:[.,]\d{1,2})?$/.test(value)) return null;
  const [reais, centavos = ""] = value.split(/[.,]/);
  const cents = Number(reais + centavos.padEnd(2, "0"));
  // Deixa margem para o custo fixo e para a conversão em reais no teto de tentativas.
  return Number.isSafeInteger(cents * MODEL_RESULTS.callCapacity * 2) ? cents / 100 : null;
}

export function maxProfitableCost({ calls, margin }, fixedCost) {
  if (!calls || margin <= fixedCost) return null;

  const cents = Math.floor(((margin - fixedCost) / calls) * 100);
  const cost = cents / 100;
  // O preço de equilíbrio deixa lucro zero e fica fora do limite lucrativo.
  return margin > calls * cost + fixedCost ? cost : (cents - 1) / 100;
}

export function summarizeCuts(cuts) {
  let bestCut = cuts[0];
  let breakEven = null;
  let lastProfitableCut = null;

  for (const cut of cuts.slice(1)) {
    if (cut.profit > bestCut.profit) bestCut = cut;
    if (!breakEven && cut.profit >= 0) breakEven = cut;
    if (cut.profit > 0) lastProfitableCut = cut;
  }

  return { bestCut, breakEven, lastProfitableCut };
}

export function createProfitCurve(scenario) {
  const points = [];
  for (let calls = 0; calls <= MODEL_RESULTS.callCapacity; calls += 250) {
    points.push(financialOutcome(calls, scenario));
  }
  return points;
}
