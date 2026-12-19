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

export function createProfitCurve(scenario) {
  const points = [];
  for (let calls = 0; calls <= MODEL_RESULTS.callCapacity; calls += 250) {
    points.push(financialOutcome(calls, scenario));
  }
  return points;
}
