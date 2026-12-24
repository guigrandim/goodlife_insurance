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
import {
  createProfitByAttempt, createProfitCurve, financialOutcome, maxProfitableCost, parseAttemptCost, summarizeCuts,
} from "utils/roi";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});

const currencyWithCents = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

function money(value, digits = 0) {
  return (digits === 2 ? currencyWithCents : currency).format(value || 0);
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
        borderColor: "#17657b",
        backgroundColor: "rgba(8, 127, 120, 0.09)",
        borderWidth: 2.5,
        fill: false,
        pointRadius: 0,
        tension: 0.18,
      },
      {
        label: "Seleção sem ordenação",
        data: gainCurve.map((point) => point.base_pct),
        borderColor: "#748397",
        borderDash: [6, 5],
        borderWidth: 1.5,
        pointRadius: 0,
      },
      {
        label: "Meta de 80%",
        data: gainCurve.map(() => 80),
        borderColor: "#748397",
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
      legend: { position: "top", align: "end", labels: { usePointStyle: true, boxWidth: 8, color: "#425165" } },
      tooltip: {
        callbacks: {
          title: (items) => Number(items[0].label).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + "% da base",
          label: (item) => " " + item.dataset.label + ": " + Number(item.raw).toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + "%",
        },
      },
    },
    scales: {
      x: {
        title: { color: "#425165", display: true, text: "% da base selecionada" },
        min: 0,
        max: 100,
        ticks: { color: "#536477", maxTicksLimit: 8, callback: (value, index) => gainCurve[index] ? gainCurve[index].base_pct + "%" : "" },
        grid: { display: false },
      },
      y: {
        border: { dash: [3, 4] },
        grid: { color: "#e5eaf0" },
        min: 0,
        max: 100,
        title: { color: "#425165", display: true, text: "% do score acumulado" },
        ticks: { color: "#536477", callback: (value) => value + "%" },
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

const selectedVolumeMarker = {
  id: "selectedVolumeMarker",
  afterDatasetsDraw(chart, _args, selection) {
    const { ctx, chartArea, scales } = chart;
    const x = scales.x.getPixelForValue(selection.calls);
    const y = scales.y.getPixelForValue(selection.profit);
    ctx.save();
    ctx.strokeStyle = "#17657b";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(x, chartArea.top);
    ctx.lineTo(x, chartArea.bottom);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#17657b";
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, 2 * Math.PI);
    ctx.fill();
    ctx.strokeStyle = "#172236";
    ctx.lineWidth = 2;
    ctx.stroke();
    const label = selection.calls.toLocaleString("pt-BR") + " ligações · " + money(selection.profit, 2);
    ctx.font = '600 12px "Public Sans", sans-serif';
    const width = ctx.measureText(label).width + 16;
    const left = Math.max(0, Math.min(chart.width - width, x - width / 2));
    const top = Math.max(chartArea.top, y - 32);
    ctx.fillStyle = "#142f3c";
    ctx.fillRect(left, top, width, 24);
    ctx.fillStyle = "#ffffff";
    ctx.textBaseline = "middle";
    ctx.fillText(label, left + 8, top + 12);
    ctx.restore();
  },
};

function ProfitCurve({ scenario, selectedCalls, bestCalls, selectedProfit }) {
  const curve = React.useMemo(() => {
    const volumes = new Set(createProfitCurve(scenario).map((point) => point.calls));
    volumes.add(bestCalls);
    return [...volumes].sort((a, b) => a - b).map((calls) => financialOutcome(calls, scenario));
  }, [scenario, bestCalls]);
  const data = React.useMemo(() => ({
    datasets: [
      {
        label: "Ranking do modelo",
        data: curve.map((point) => ({ x: point.calls, y: point.profit })),
        borderColor: "#17657b",
        borderWidth: 2.5,
        pointRadius: ({ dataIndex }) => curve[dataIndex].calls === bestCalls ? 4 : 0,
        pointBackgroundColor: "#142f3c",
        pointHoverRadius: 5,
        tension: 0.2,
      },
      {
        label: "Seleção aleatória",
        data: curve.map(({ calls }) => ({ x: calls, y: financialOutcome(calls, scenario, false).profit })),
        borderColor: "#748397",
        borderDash: [6, 5],
        borderWidth: 1.5,
        pointRadius: 0,
        tension: 0.15,
      },
      {
        label: "Lucro zero",
        data: curve.map(({ calls }) => ({ x: calls, y: 0 })),
        borderColor: "#748397",
        borderWidth: 1,
        pointRadius: 0,
      },
    ],
  }), [curve, scenario, bestCalls]);
  const options = {
    responsive: true,
    animation: false,
    maintainAspectRatio: false,
    interaction: { intersect: false, mode: "index" },
    plugins: {
      selectedVolumeMarker: { calls: selectedCalls, profit: selectedProfit },
      legend: { position: "top", align: "end", labels: { usePointStyle: true, boxWidth: 8, color: "#425165" } },
      tooltip: {
        callbacks: {
          title: (items) => {
            const calls = items[0].parsed.x;
            const volume = calls.toLocaleString("pt-BR") + " ligações";
            const markers = [];
            if (calls === selectedCalls) markers.push("volume selecionado");
            if (calls === bestCalls) markers.push("melhor corte");
            return [volume, ...markers].join(" · ");
          },
          label: (item) => " " + item.dataset.label + ": " + money(item.parsed.y, 2),
        },
      },
    },
    scales: {
      x: {
        type: "linear",
        min: 0,
        max: MODEL_RESULTS.callCapacity,
        title: { color: "#425165", display: true, text: "Tentativas de ligação" },
        grid: { display: false },
        ticks: { color: "#536477", maxTicksLimit: 7, callback: (value) => Number(value).toLocaleString("pt-BR") },
      },
      y: {
        border: { dash: [3, 4] },
        grid: { color: "#e5eaf0" },
        title: { color: "#425165", display: true, text: "Lucro incremental estimado" },
        ticks: { color: "#536477", callback: (value) => money(value) },
      },
    },
  };
  return <div className="chart-frame roi-chart"><Line data={data} options={options} plugins={[selectedVolumeMarker]} updateMode="none" /></div>;
}

function Results() {
  const [scenarioKey, setScenarioKey] = React.useState("base");
  const [costInput, setCostInput] = React.useState(() => decimal(ROI_SCENARIOS[1].costPerAttempt, 2));
  const [calls, setCalls] = React.useState(MODEL_RESULTS.callCapacity);
  const referenceScenario = ROI_SCENARIOS.find((item) => item.key === scenarioKey);
  const costPerAttempt = parseAttemptCost(costInput);
  const scenario = React.useMemo(
    () => costPerAttempt === null ? null : { ...referenceScenario, costPerAttempt },
    [referenceScenario, costPerAttempt],
  );
  const cuts = React.useMemo(() => scenario && createProfitByAttempt(scenario), [scenario]);
  const { bestCut, breakEven, lastProfitableCut } = React.useMemo(() => cuts ? summarizeCuts(cuts) : {}, [cuts]);
  const current = cuts?.[calls];
  const nearbyCuts = cuts?.slice(Math.max(0, calls - 2), calls + 3);
  const costLimit = current ? maxProfitableCost(current, scenario.fixedCost) : null;
  const changeScenario = (event) => {
    const nextScenario = ROI_SCENARIOS.find((item) => item.key === event.target.value);
    setScenarioKey(nextScenario.key);
    setCostInput(decimal(nextScenario.costPerAttempt, 2));
  };
  const exportCuts = () => {
    const number = (value) => value === null ? "" : value.toFixed(4).replace(".", ",");
    const header = "Tentativas;Margem da tentativa (BRL);Custo da tentativa (BRL);Contribuição da tentativa (BRL);Custo fixo acumulado (BRL);Custo acumulado (BRL);Lucro acumulado (BRL);ROI (%)";
    const rows = cuts.map((cut) => [
      cut.calls, number(cut.marginalMargin), number(cut.calls ? scenario.costPerAttempt : 0),
      number(cut.marginalProfit), number(cut.calls ? scenario.fixedCost : 0),
      number(cut.campaignCost), number(cut.profit), number(cut.roiPct),
    ].join(";"));
    const url = URL.createObjectURL(new Blob(["\uFEFF", [header, ...rows].join("\r\n")], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `lucro-por-tentativa-${scenario.key}.csv`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const randomOutcome = scenario && financialOutcome(calls, scenario, false);
  const profitDifference = current && current.profit - randomOutcome.profit;
  const liftAgainstDraw = MODEL_RESULTS.topKInterested / MODEL_RESULTS.topKRandomInterested;
  const thresholdPct = MODEL_RESULTS.threshold * 100;
  const simulationCsv = current && [
    "Cenário;Ligações;Custo por tentativa (BRL);Apólices estimadas;Receita;Custo;Lucro;ROI (%)",
    [scenario.name, current.calls, decimal(costPerAttempt, 2), decimal(current.incrementalPolicies),
      decimal(current.revenue, 2), decimal(current.campaignCost, 2),
      decimal(current.profit, 2), current.roiPct === null ? "" : decimal(current.roiPct, 2)].join(";"),
  ].join("\r\n");

  return (
    <div className="page-stack results-page">
      <section className="page-intro">
        <div>

          <h2 className="ts-title">Quantas ligações valem a pena?</h2>
          <p>Resultados no teste reservado e simulação financeira com limite de 20.000 ligações, sem rediscagens.</p>
        </div>
        <div className="intro-side-note">
          <span>Modelo final</span>
          <strong>{MODEL_RESULTS.model}</strong>
          {simulationCsv && <a download="simulacao-campanha.csv" href={"data:text/csv;charset=utf-8," + encodeURIComponent("\uFEFF" + simulationCsv)}>
            Exportar simulação em CSV
          </a>}
        </div>
      </section>

      <section className="panel-card roi-panel">
        <div className="section-heading roi-heading">
          <div>

            <h3>Simule o lucro da campanha</h3>
            <p>Escolha um cenário e ajuste o número de ligações. Compare o lucro estimado com o melhor volume simulado.</p>
            <p><strong>ROI simulado.</strong> Receita, margem e custos são valores ilustrativos propostos na Etapa 01. A base de pesquisa informa interesse declarado. Use o simulador para explorar como o retorno da campanha varia com o cenário e o número de ligações.</p>
          </div>
        </div>

        <div className="campaign-spotlight">
          <div className="campaign-evidence">
          {current && <div className="spotlight-profit" aria-live="polite">
            <span>Lucro estimado no volume escolhido</span>
            <strong className={current.profit < 0 ? "profit-loss" : ""}>{money(current.profit, 2)}</strong>
            <span>{calls.toLocaleString("pt-BR")} ligações no cenário {scenario.name.toLowerCase()}</span>
            <span>Sorteio no mesmo volume: {money(randomOutcome.profit, 2)}. Diferença entre ranking e sorteio: {money(profitDifference, 2)}.</span>
          </div>}
        {current && <div className="roi-chart-container">
          <ProfitCurve scenario={scenario} selectedCalls={calls} bestCalls={bestCut.calls} selectedProfit={current.profit} />
        </div>}
        <div className="call-control">
          <div className="call-control-label">
            <label htmlFor="call-range">Tentativas de ligação</label>
            <span>Máximo de 20.000 · uma tentativa por cliente</span>
          </div>
          <div className="call-input-row">
            <input id="call-range" type="range" min="0" max={MODEL_RESULTS.callCapacity} step="100" value={calls} onChange={(event) => setCalls(Number(event.target.value))} />
            <input className="call-number" aria-label="Quantidade de ligações" type="number" min="0" max={MODEL_RESULTS.callCapacity} step="1" value={calls} onChange={(event) => setCalls(Math.max(0, Math.min(MODEL_RESULTS.callCapacity, Math.trunc(Number(event.target.value)) || 0)))} />
          </div>
          <div className="range-labels"><span>0</span><span>20.000 ligações</span></div>
        </div>
          </div>
          <div className="campaign-controls">
          <label className="scenario-select">
            <span>Cenário</span>
            <select value={scenarioKey} onChange={changeScenario}>
              {ROI_SCENARIOS.map((item) => <option value={item.key} key={item.key}>{item.name}</option>)}
            </select>
          </label>
          <label className="scenario-select attempt-cost">
            <span>Custo por tentativa (R$)</span>
            <input type="text" inputMode="decimal" value={costInput} onChange={(event) => setCostInput(event.target.value)}
              aria-invalid={costPerAttempt === null} aria-describedby={costPerAttempt === null ? "attempt-cost-error" : undefined} />
          </label>
          {costPerAttempt === null && <p id="attempt-cost-error" className="attempt-cost-error" role="alert">Informe um custo a partir de R$ 0,00, com até duas casas decimais.</p>}
        {current && <div className="selected-cut-note" aria-live="polite">
          <span>Melhor volume entre os cortes simulados</span>
          <strong>{bestCut.calls === 0 ? "Não iniciar a campanha" : bestCut.calls.toLocaleString("pt-BR") + " ligações"}</strong>
          <span>{money(bestCut.profit, 2)} de lucro estimado após os custos</span>
          <button type="button" className="primary-button" onClick={() => setCalls(bestCut.calls)} disabled={calls === bestCut.calls}>
            Usar melhor corte
          </button>
          <span>Maior volume com lucro: {lastProfitableCut ? lastProfitableCut.calls.toLocaleString("pt-BR") + " ligações" : "nenhum"}</span>
          <span>Custo máximo por tentativa para ter lucro no volume escolhido: {costLimit === null ? "indisponível" : money(costLimit, 2)}</span>
        </div>}
          </div>
        </div>

        {current && <>
        <div className="roi-kpis">
          <ExecutiveMetric label="Receita incremental" value={money(current.revenue)} detail="Apólices incrementais × receita por apólice" />
          <ExecutiveMetric label="Apólices incrementais" value={decimal(current.incrementalPolicies, 1)} detail="Estimativa sobre o grupo selecionado" />
          <ExecutiveMetric label="Custo da campanha" value={money(current.campaignCost, 2)} detail="Tentativas + custo fixo do cenário" tone="metric-muted" />
          <ExecutiveMetric label="ROI simulado" value={current.roiPct === null ? "Sem campanha" : decimal(current.roiPct, 2) + "%"} detail="Lucro estimado dividido pelo custo da campanha" tone={current.profit >= 0 ? "metric-positive" : "metric-negative"} />
          <ExecutiveMetric label="Interessados alcançados" value={decimal(current.reachedInterested, 0)} detail={"Estimativa com alcance de " + decimal(scenario.reach * 100, 0) + "%"} tone="metric-muted" />
        </div>

        <section className="results-block" aria-labelledby="profit-by-attempt">
          <div className="section-heading">
            <h3 id="profit-by-attempt">Etapa 09.02 · Lucro acumulado por tentativa</h3>
            <button type="button" className="primary-button" onClick={exportCuts}>Exportar todos os cortes em CSV</button>
          </div>
          <p>Use o campo de ligações para consultar qualquer corte de 0 a 20.000. A tabela mostra a posição selecionada e as posições vizinhas, projetadas a partir do ranking do teste.</p>
          <p>{breakEven ? `Primeiro corte sem prejuízo neste cenário: ${breakEven.calls.toLocaleString("pt-BR")} tentativas.` : "Nenhum volume positivo cobre os custos neste cenário."} O custo fixo de {money(scenario.fixedCost)} entra uma única vez, na primeira tentativa.</p>
          <div className="table-scroll">
            <table className="ranking-table">
              <thead><tr><th scope="col">Tentativas</th><th scope="col">Margem da tentativa</th><th scope="col">Contribuição após custo da tentativa</th><th scope="col">Lucro acumulado</th><th scope="col">ROI acumulado</th></tr></thead>
              <tbody>
                {nearbyCuts.map((cut) => (
                  <tr key={cut.calls} aria-current={cut.calls === calls ? "true" : undefined}>
                    <td>{cut.calls.toLocaleString("pt-BR")}{cut.calls === calls && " (selecionado)"}</td>
                    <td>{cut.calls ? money(cut.marginalMargin, 2) : "—"}</td>
                    <td>{cut.calls ? money(cut.marginalProfit, 2) : "—"}</td>
                    <td>{money(cut.profit, 2)}</td>
                    <td>{cut.roiPct === null ? "—" : decimal(cut.roiPct, 2) + "%"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <div className="assumption-strip">
          <div><strong>Premissas do cenário {scenario.name.toLowerCase()}</strong><span>Alcance {decimal(scenario.reach * 100, 0)}% · emissão entre interessados contatados {decimal(scenario.emissionWithInterest * 100, 0)}% · emissão sem contato {decimal(scenario.emissionWithoutContactInterest * 100, 0)}%</span></div>
          <div><strong>Economia por apólice</strong><span>Receita {money(scenario.revenuePerPolicy)} · margem {money(scenario.marginPerPolicy)}</span></div>
          <div><strong>Custo da campanha</strong><span>{money(scenario.costPerAttempt, 2)} por tentativa · custo fixo {money(scenario.fixedCost)}</span></div>
        </div>
        <p className="simulation-disclaimer">Finanças precisa validar os valores monetários. Um piloto com clientes sorteados para receber ou não a ligação pode medir quantas vendas a campanha gera.</p>
        </>}
      </section>

      <section className="results-block split-panel">
        <div className="panel-card gain-panel">
          <div className="section-heading">
            <div>

              <h3>Por que priorizar pelo ranking?</h3>
            </div>
          </div>
          <GainCurve />
          <p className="chart-caption">O gráfico mostra quanto do interesse estimado se acumula à medida que avançamos na lista. A linha diagonal é a referência de uma lista sem prioridade.</p>
        </div>
        <aside className="panel-card ranking-summary">

          <h3>Top {MODEL_RESULTS.topK.toLocaleString("pt-BR")} do teste</h3>
          <div className="lift-number">{decimal(MODEL_RESULTS.topKPrecision * 100, 2)}<small>%</small></div>
          <p>Precisão no ranking, contra {decimal(MODEL_RESULTS.topKRandomPrecision * 100, 2)}% na seleção aleatória.</p>
          <div className="summary-divider" />
          <div className="summary-pair"><span>Interessados no ranking</span><strong>{MODEL_RESULTS.topKInterested.toLocaleString("pt-BR")}</strong></div>
          <div className="summary-pair"><span>Interessados aleatórios esperados</span><strong>{MODEL_RESULTS.topKRandomInterested.toLocaleString("pt-BR")}</strong></div>
          <div className="summary-pair"><span>Interesse no ranking vs. sorteio</span><strong>{decimal(liftAgainstDraw, 2)}×</strong></div>
          <p className="metric-footnote">{decimal(MODEL_RESULTS.topKLift, 2)}× em relação à taxa geral de {decimal(MODEL_RESULTS.positiveRatePct, 2)}% no teste.</p>
          <div className="capacity-callout">
            <strong>Meta de cobertura: 80%</strong>
            <span>Estimativa: {MODEL_RESULTS.callsForTarget.toLocaleString("pt-BR")} ligações. O volume excede a capacidade em {(MODEL_RESULTS.callsForTarget - MODEL_RESULTS.callCapacity).toLocaleString("pt-BR")}.</span>
          </div>
        </aside>
      </section>

      <section className="panel-card results-block interest-drivers">
        <h3>Quem demonstrou mais interesse?</h3>
        <p>Na pesquisa usada para treinar o modelo, o interesse variou principalmente conforme o histórico de seguro e as características do veículo.</p>
        <div className="metric-grid">
          <ExecutiveMetric label="Veículo com dano e sem seguro veicular prévio" value="25,01%" detail="Declararam interesse, frente a 0,55% entre os demais." />
          <ExecutiveMetric label="Veículo de 1 a 2 anos" value="17,48%" detail="Declararam interesse, frente a 4,31% entre quem tinha veículo com menos de 1 ano." />
        </div>
        <p className="metric-footnote">São diferenças observadas entre grupos da pesquisa. O modelo combina vários dados do cliente para estimar seu interesse individual.</p>
      </section>

      <details className="panel-card results-block model-details">
        <summary>Ver detalhes da avaliação do modelo</summary>
        <div className="section-heading">
          <div>

            <h3>Como o modelo se saiu no teste?</h3>
          </div>
          <span className="subtle-count">{MODEL_RESULTS.testCustomers.toLocaleString("pt-BR")} clientes</span>
        </div>
        <div className="metric-grid">
          <ExecutiveMetric label="Acerto nas indicações" value={decimal(MODEL_RESULTS.precision * 100, 2) + "%"} detail="Dos clientes apontados como interessados, quantos declararam interesse" />
          <ExecutiveMetric label="Cobertura dos interessados" value={decimal(MODEL_RESULTS.recall * 100, 2) + "%"} detail="Dos interessados da pesquisa, quantos o modelo identificou" />
          <ExecutiveMetric label="F1" value={decimal(MODEL_RESULTS.f1 * 100, 2) + "%"} detail="Equilíbrio entre precisão e recall" />
          <ExecutiveMetric label="Average Precision" value={decimal(MODEL_RESULTS.averagePrecision * 100, 2) + "%"} detail="Qualidade geral da ordenação" />
          <ExecutiveMetric label="Brier score" value={decimal(MODEL_RESULTS.brier, 4)} detail={"Referência simples: " + decimal(MODEL_RESULTS.baselineBrier, 4)} tone="metric-muted" />
          <ExecutiveMetric label="Limiar de classificação" value={decimal(thresholdPct, 2) + "%"} detail={MODEL_RESULTS.classifiedPositive.toLocaleString("pt-BR") + " clientes acima do corte"} tone="metric-muted" />
        </div>
        <p className="metric-footnote">O Brier score mede o erro das probabilidades; valores menores são melhores. Os scores não passaram por calibração formal e estimam interesse declarado na pesquisa.</p>
      </details>
    </div>
  );
}

export default Results;
