import React from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import gainCurve from "data/test-gain-curve.json";
import { MODEL_RESULTS, ROI_SCENARIOS } from "data/project-results";
import { createProfitCurve, financialOutcome, findBestCut } from "utils/roi";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});

function money(value) {
  return currency.format(value || 0);
}

function decimal(value, digits = 1) {
  return Number(value || 0).toLocaleString("pt-BR", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function ExecutiveMetric({ label, value, detail, tone = "" }) {
  return (
    <article className={"executive-metric " + tone}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  );
}

function GainCurve() {
  const capacityPct = (MODEL_RESULTS.callCapacity / MODEL_RESULTS.totalPortfolio) * 100;
  const data = {
    labels: gainCurve.map((point) => point.base_pct),
    datasets: [
      {
        label: "Ranking do modelo",
        data: gainCurve.map((point) => point.acc_score_pct),
        borderColor: "#087f78",
        backgroundColor: "rgba(8, 127, 120, 0.09)",
        borderWidth: 2.5,
        fill: true,
        pointRadius: 0,
        tension: 0.18,
      },
      {
        label: "Seleção sem ordenação",
        data: gainCurve.map((point) => point.base_pct),
        borderColor: "#9aa9ad",
        borderDash: [6, 5],
        borderWidth: 1.5,
        pointRadius: 0,
      },
      {
        label: "Meta de 80%",
        data: gainCurve.map(() => 80),
        borderColor: "#d99a42",
        borderDash: [3, 5],
        borderWidth: 1.2,
        pointRadius: 0,
      },
    ],
  };
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { intersect: false, mode: "index" },
    plugins: {
      legend: { position: "bottom", labels: { usePointStyle: true, boxWidth: 8 } },
      tooltip: {
        callbacks: {
          title: (items) => Number(items[0].label).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + "% da base",
          label: (item) => " " + item.dataset.label + ": " + Number(item.raw).toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + "%",
        },
      },
    },
    scales: {
      x: {
        title: { display: true, text: "% da base selecionada" },
        min: 0,
        max: 100,
        ticks: { maxTicksLimit: 8, callback: (value, index) => gainCurve[index] ? gainCurve[index].base_pct + "%" : "" },
        grid: { display: false },
      },
      y: {
        min: 0,
        max: 100,
        title: { display: true, text: "% do score acumulado" },
        ticks: { callback: (value) => value + "%" },
      },
    },
  };
  return (
    <div className="chart-frame gain-chart">
      <Line data={data} options={options} />
      <span className="capacity-guide" style={{ left: "calc(42px + (100% - 68px) * " + (capacityPct / 100) + ")" }}>
        Capacidade: {decimal(capacityPct, 1)}% da base
      </span>
    </div>
  );
}

function ProfitCurve({ scenario, selectedCalls }) {
  const curve = createProfitCurve(scenario);
  const selectedIndex = Math.round(selectedCalls / 250);
  const data = {
    labels: curve.map((point) => point.calls),
    datasets: [
      {
        label: "Ranking do modelo",
        data: curve.map((point) => point.profit),
        borderColor: "#087f78",
        backgroundColor: "rgba(8, 127, 120, 0.1)",
        fill: true,
        borderWidth: 2.5,
        pointRadius: (context) => context.dataIndex === selectedIndex ? 5 : 0,
        pointHoverRadius: 5,
        tension: 0.2,
      },
      {
        label: "Seleção aleatória",
        data: curve.map((point) => financialOutcome(point.calls, scenario, false).profit),
        borderColor: "#9aa9ad",
        borderDash: [6, 5],
        borderWidth: 1.5,
        pointRadius: 0,
        tension: 0.15,
      },
      {
        label: "Lucro zero",
        data: curve.map(() => 0),
        borderColor: "#d6dfe0",
        borderWidth: 1,
        pointRadius: 0,
      },
    ],
  };
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { intersect: false, mode: "index" },
    plugins: {
      legend: { position: "bottom", labels: { usePointStyle: true, boxWidth: 8 } },
      tooltip: {
        callbacks: {
          title: (items) => Number(items[0].label).toLocaleString("pt-BR") + " ligações",
          label: (item) => " " + item.dataset.label + ": " + money(item.raw),
        },
      },
    },
    scales: {
      x: {
        title: { display: true, text: "Tentativas de ligação" },
        grid: { display: false },
        ticks: { maxTicksLimit: 7, callback: (value, index) => Number(curve[index]?.calls || 0).toLocaleString("pt-BR") },
      },
      y: {
        title: { display: true, text: "Lucro incremental estimado" },
        ticks: { callback: (value) => money(value) },
      },
    },
  };
  return <div className="chart-frame roi-chart"><Line data={data} options={options} /></div>;
}

function Results() {
  const [scenarioKey, setScenarioKey] = React.useState("base");
  const [calls, setCalls] = React.useState(MODEL_RESULTS.callCapacity);
  const scenario = ROI_SCENARIOS.find((item) => item.key === scenarioKey) || ROI_SCENARIOS[1];
  const current = financialOutcome(calls, scenario);
  const bestCut = findBestCut(scenario);
  const thresholdPct = MODEL_RESULTS.threshold * 100;

  return (
    <div className="page-stack results-page">
      <section className="page-intro">
        <div>
          <span className="eyebrow">DESEMPENHO E ECONOMIA DA CAMPANHA</span>
          <h2>O ranking concentra mais interesse no início da lista</h2>
          <p>Resultados no teste reservado e simulação financeira com limite de 20.000 ligações, sem rediscagens.</p>
        </div>
        <div className="intro-side-note">
          <span>Modelo final</span>
          <strong>{MODEL_RESULTS.model}</strong>
        </div>
      </section>

      <section className="results-block">
        <div className="section-heading">
          <div>
            <span className="eyebrow">TESTE RESERVADO</span>
            <h3>Métricas do classificador</h3>
          </div>
          <span className="subtle-count">{MODEL_RESULTS.testCustomers.toLocaleString("pt-BR")} clientes</span>
        </div>
        <div className="metric-grid">
          <ExecutiveMetric label="Precisão" value={decimal(MODEL_RESULTS.precision * 100, 2) + "%"} detail="Dos classificados como interessados" />
          <ExecutiveMetric label="Recall" value={decimal(MODEL_RESULTS.recall * 100, 2) + "%"} detail="Interessados encontrados no corte" />
          <ExecutiveMetric label="F1" value={decimal(MODEL_RESULTS.f1 * 100, 2) + "%"} detail="Equilíbrio entre precisão e recall" />
          <ExecutiveMetric label="Average Precision" value={decimal(MODEL_RESULTS.averagePrecision * 100, 2) + "%"} detail="Qualidade geral da ordenação" />
          <ExecutiveMetric label="Brier score" value={decimal(MODEL_RESULTS.brier, 4)} detail={"Referência simples: " + decimal(MODEL_RESULTS.baselineBrier, 4)} tone="metric-muted" />
          <ExecutiveMetric label="Limiar de classificação" value={decimal(thresholdPct, 2) + "%"} detail={MODEL_RESULTS.classifiedPositive.toLocaleString("pt-BR") + " clientes acima do corte"} tone="metric-muted" />
        </div>
        <p className="metric-footnote">O Brier score mede o erro das probabilidades; valores menores são melhores. Os scores não passaram por calibração formal e estimam interesse declarado na pesquisa.</p>
      </section>

      <section className="results-block split-panel">
        <div className="panel-card gain-panel">
          <div className="section-heading">
            <div>
              <span className="eyebrow">GANHOS ACUMULADOS</span>
              <h3>Score acumulado por posição na lista</h3>
            </div>
          </div>
          <GainCurve />
          <p className="chart-caption">A linha do modelo mostra a parcela acumulada dos scores. A linha diagonal representa uma lista sem ordenação.</p>
        </div>
        <aside className="panel-card ranking-summary">
          <span className="eyebrow">CORTE AVALIADO</span>
          <h3>Top {MODEL_RESULTS.topK.toLocaleString("pt-BR")} do teste</h3>
          <div className="lift-number">{decimal(MODEL_RESULTS.topKPrecision * 100, 2)}<small>%</small></div>
          <p>Precisão no ranking, contra {decimal(MODEL_RESULTS.topKRandomPrecision * 100, 2)}% na seleção aleatória.</p>
          <div className="summary-divider" />
          <div className="summary-pair"><span>Interessados no ranking</span><strong>{MODEL_RESULTS.topKInterested.toLocaleString("pt-BR")}</strong></div>
          <div className="summary-pair"><span>Interessados aleatórios esperados</span><strong>{MODEL_RESULTS.topKRandomInterested.toLocaleString("pt-BR")}</strong></div>
          <div className="summary-pair"><span>Lift</span><strong>{decimal(MODEL_RESULTS.topKLift, 2)}×</strong></div>
          <div className="capacity-callout">
            <strong>Meta de cobertura: 80%</strong>
            <span>Estimativa: {MODEL_RESULTS.callsForTarget.toLocaleString("pt-BR")} ligações. O volume excede a capacidade em {(MODEL_RESULTS.callsForTarget - MODEL_RESULTS.callCapacity).toLocaleString("pt-BR")}.</span>
          </div>
        </aside>
      </section>

      <section className="panel-card roi-panel">
        <div className="section-heading roi-heading">
          <div>
            <span className="eyebrow">SIMULAÇÃO FINANCEIRA</span>
            <h3>Explore o retorno conforme o tamanho da lista</h3>
            <p>O valor projetado usa os scores do teste e as premissas selecionadas.</p>
          </div>
          <label className="scenario-select">
            <span>Cenário</span>
            <select value={scenarioKey} onChange={(event) => setScenarioKey(event.target.value)}>
              {ROI_SCENARIOS.map((item) => <option value={item.key} key={item.key}>{item.name}</option>)}
            </select>
          </label>
        </div>

        <div className="call-control">
          <div className="call-control-label">
            <label htmlFor="call-range">Tentativas de ligação</label>
            <span>Máximo de 20.000 · uma tentativa por cliente</span>
          </div>
          <div className="call-input-row">
            <input id="call-range" type="range" min="0" max={MODEL_RESULTS.callCapacity} step="100" value={calls} onChange={(event) => setCalls(Number(event.target.value))} />
            <input className="call-number" aria-label="Quantidade de ligações" type="number" min="0" max={MODEL_RESULTS.callCapacity} step="1" value={calls} onChange={(event) => setCalls(Math.max(0, Math.min(MODEL_RESULTS.callCapacity, Number(event.target.value) || 0)))} />
          </div>
          <div className="range-labels"><span>0</span><span>20.000 ligações</span></div>
        </div>

        <div className="roi-kpis">
          <ExecutiveMetric label="Receita incremental" value={money(current.revenue)} detail="Apólices incrementais × receita por apólice" />
          <ExecutiveMetric label="Apólices incrementais" value={decimal(current.incrementalPolicies, 1)} detail="Estimativa sobre o grupo selecionado" />
          <ExecutiveMetric label="Custo da campanha" value={money(current.campaignCost)} detail="Tentativas + custo fixo do cenário" tone="metric-muted" />
          <ExecutiveMetric label="Lucro incremental" value={money(current.profit)} detail={current.profit >= 0 ? "Resultado após os custos da campanha" : "Corte com prejuízo esperado"} tone={current.profit >= 0 ? "metric-positive" : "metric-negative"} />
          <ExecutiveMetric label="ROI" value={current.roiPct === null ? "Indefinido" : decimal(current.roiPct, 1) + "%"} detail="Lucro incremental ÷ custo da campanha" tone={current.profit >= 0 ? "metric-positive" : "metric-negative"} />
          <ExecutiveMetric label="Interessados alcançados" value={decimal(current.reachedInterested, 0)} detail={"Estimativa com alcance de " + decimal(scenario.reach * 100, 0) + "%"} tone="metric-muted" />
        </div>

        <div className="selected-cut-note">
          <span>Corte de maior lucro neste cenário</span>
          <strong>{bestCut.calls.toLocaleString("pt-BR")} ligações</strong>
          <span>{money(bestCut.profit)} de lucro incremental estimado</span>
        </div>

        <div className="roi-chart-container">
          <ProfitCurve scenario={scenario} selectedCalls={calls} />
        </div>

        <div className="assumption-strip">
          <div><strong>Premissas do cenário {scenario.name.toLowerCase()}</strong><span>Alcance {decimal(scenario.reach * 100, 0)}% · emissão entre interessados contatados {decimal(scenario.emissionWithInterest * 100, 0)}% · emissão sem contato {decimal(scenario.emissionWithoutContactInterest * 100, 0)}%</span></div>
          <div><strong>Economia por apólice</strong><span>Receita {money(scenario.revenuePerPolicy)} · margem {money(scenario.marginPerPolicy)}</span></div>
          <div><strong>Custo da campanha</strong><span>{money(scenario.costPerAttempt)} por tentativa · custo fixo {money(scenario.fixedCost)}</span></div>
        </div>
        <p className="simulation-disclaimer">Apólices e ROI são projeções. Um piloto randomizado deve medir o aumento de emissões atribuído às ligações. Valide as premissas com Comercial e Finanças.</p>
      </section>
    </div>
  );
}

export default Results;
