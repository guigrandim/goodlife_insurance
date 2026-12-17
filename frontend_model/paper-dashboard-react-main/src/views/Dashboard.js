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
import { parseCustomerCsv } from "utils/csv";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

const features = [
  ["Gênero", "gender", "Female ou Male, conforme cadastro."],
  ["Idade", "age", "Idade em anos. Mínimo aceito: 20."],
  ["Região", "region_code", "Código numérico. Na base, de 0 a 52."],
  ["Canal histórico", "policy_sales_channel", "Código do canal da apólice de saúde. Na base, de 1 a 163."],
  ["Seguro veicular anterior", "previously_insured", "0 para não, 1 para sim."],
  ["Prêmio anual de saúde", "annual_premium", "Valor em rupias indianas (INR)."],
  ["Tempo de relacionamento", "vintage", "Dias como cliente. Na base, de 10 a 299."],
  ["Habilitação", "driving_license", "0 para não, 1 para sim."],
  ["Idade do veículo", "vehicle_age", "< 1 Year, 1-2 Year ou > 2 Years."],
  ["Dano no veículo", "vehicle_damage", "No para não, Yes para sim."],
];

const initialForm = {
  gender: "",
  age: "",
  region_code: "",
  policy_sales_channel: "",
  previously_insured: "",
  annual_premium: "",
  vintage: "",
  driving_license: "",
  vehicle_age: "",
  vehicle_damage: "",
  id: "",
};

function percent(value, digits = 2) {
  return Number(value || 0).toLocaleString("pt-BR", {
    style: "percent",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function displayScore(value) {
  return percent(value, 2);
}

async function sendForScoring(records) {
  const response = await fetch("/api/predict", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ records }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Não foi possível pontuar os clientes.");
  return data;
}

function GainChart({ curve }) {
  const data = {
    labels: curve.map((point) => Number(point[0]).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + "%"),
    datasets: [
      {
        label: "Score acumulado",
        data: curve.map((point) => point[1]),
        borderColor: "#087f78",
        backgroundColor: "rgba(8, 127, 120, 0.1)",
        fill: true,
        pointRadius: 0,
        borderWidth: 2.5,
        tension: 0.2,
      },
      {
        label: "Sem ordenação",
        data: curve.map((point) => point[0]),
        borderColor: "#a7b4b6",
        borderDash: [5, 5],
        pointRadius: 0,
        borderWidth: 1.5,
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
          label: (item) => " " + item.dataset.label + ": " + Number(item.raw).toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + "%",
        },
      },
    },
    scales: {
      x: { title: { display: true, text: "% da base selecionada" }, grid: { display: false } },
      y: {
        min: 0,
        max: 100,
        title: { display: true, text: "% do score acumulado" },
        ticks: { callback: (value) => value + "%" },
      },
    },
  };
  return <div className="chart-frame gain-chart"><Line data={data} options={options} /></div>;
}

function RankedResults({ result, isBatch }) {
  const validRows = result.rows || [];
  const errors = result.errors || [];

  return (
    <section className="result-panel" aria-live="polite">
      <div className="section-heading compact-heading">
        <div>
          <span className="eyebrow">RESULTADO DA PONTUAÇÃO</span>
          <h3>{isBatch ? "Clientes ordenados por score" : "Pontuação do cliente"}</h3>
        </div>
        <span className="result-count">{validRows.length} válido(s)</span>
      </div>

      {!isBatch && validRows.length > 0 && (
        <div className="single-result">
          <div>
            <span className="metric-label">Propensity Score</span>
            <strong className="single-score">{displayScore(validRows[0].score)}</strong>
          </div>
          <div>
            <span className="metric-label">Classificação</span>
            <strong className={"target-pill " + (validRows[0].target === "Interessado" ? "positive" : "neutral")}>
              {validRows[0].target}
            </strong>
          </div>
          <div>
            <span className="metric-label">Client ID</span>
            <strong>{validRows[0].client_id || "Não informado"}</strong>
          </div>
        </div>
      )}

      {isBatch && validRows.length > 0 && (
        <>
          {result.curve && result.curve.length > 1 && (
            <div className="result-chart-wrap">
              <p className="chart-caption">Score acumulado conforme a lista avança na base ranqueada.</p>
              <GainChart curve={result.curve} />
            </div>
          )}
          <div className="table-scroll">
            <table className="ranking-table">
              <thead>
                <tr>
                  <th>Nº da linha</th>
                  <th>Client ID</th>
                  <th>Propensity Score</th>
                  <th>Target</th>
                  <th>% Cumulative Propensity Score</th>
                  <th>% Base</th>
                </tr>
              </thead>
              <tbody>
                {validRows.map((row) => (
                  <tr key={row.source_row}>
                    <td>{row.source_row + 1}</td>
                    <td>{row.client_id || "Não informado"}</td>
                    <td className="score-cell">{displayScore(row.score)}</td>
                    <td><span className={"target-pill " + (row.target === "Interessado" ? "positive" : "neutral")}>{row.target}</span></td>
                    <td>{Number(row.acc_score_pct || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%</td>
                    <td>{Number(row.base_pct || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {errors.length > 0 && (
        <div className="error-list">
          <strong>{errors.length} linha(s) precisam de correção</strong>
          <ul>
            {errors.slice(0, 10).map((error) => (
              <li key={error.source_row}>Linha {error.source_row + 1}: {error.message}</li>
            ))}
          </ul>
          {errors.length > 10 && <span>Exibindo os 10 primeiros erros.</span>}
        </div>
      )}
    </section>
  );
}

function Dashboard() {
  const [mode, setMode] = React.useState("individual");
  const [form, setForm] = React.useState(initialForm);
  const [file, setFile] = React.useState(null);
  const [result, setResult] = React.useState(null);
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const changeField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setResult(null);
  };

  const submitIndividual = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const scored = await sendForScoring([form]);
      setResult({ ...scored, batch: false });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const submitBatch = async (event) => {
    event.preventDefault();
    if (!file) {
      setError("Selecione um arquivo CSV.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("O arquivo excede 2 MiB. Divida o lote e envie novamente.");
      return;
    }
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const records = parseCustomerCsv(await file.text());
      const scored = await sendForScoring(records);
      setResult({ ...scored, batch: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page-stack">
      <section className="page-intro">
        <div>
          <span className="eyebrow">FERRAMENTA DE PRIORIZAÇÃO</span>
          <h2>Encontre os clientes com maior propensão de interesse</h2>
          <p>Informe os dados de um cliente ou envie um CSV para gerar uma lista priorizada para a campanha de seguro veicular.</p>
        </div>
        <div className="intro-side-note">
          <span>Carteira disponível</span>
          <strong>Clientes de seguro saúde</strong>
        </div>
      </section>

      <section className="model-note">
        <span className="note-mark" aria-hidden="true">i</span>
        <p>
          O score estima o <strong>interesse declarado</strong> na pesquisa. Contato, emissão de apólice e faturamento são resultados distintos.
        </p>
      </section>

      <section className="panel-card">
        <div className="section-heading">
          <div>
            <span className="eyebrow">DADOS DO MODELO</span>
            <h3>O que informar</h3>
          </div>
          <span className="subtle-count">10 variáveis</span>
        </div>
        <div className="feature-grid">
          {features.map(([label, key, description], index) => (
            <article className="feature-item" key={key}>
              <span className="feature-index">{String(index + 1).padStart(2, "0")}</span>
              <div>
                <h4>{label} <code>{key}</code></h4>
                <p>{description}</p>
              </div>
            </article>
          ))}
        </div>
        <p className="field-footnote">Os intervalos de região, canal e tempo de relacionamento são os observados na base de desenvolvimento. O canal deve refletir o histórico da apólice de saúde.</p>
      </section>

      <section className="panel-card scoring-card">
        <div className="section-heading">
          <div>
            <span className="eyebrow">GERAR SCORE</span>
            <h3>Enviar dados para pontuação</h3>
          </div>
          <div className="mode-switch" role="tablist" aria-label="Formato de entrada">
            <button type="button" role="tab" aria-selected={mode === "individual"} className={mode === "individual" ? "selected" : ""} onClick={() => switchMode("individual")}>Um cliente</button>
            <button type="button" role="tab" aria-selected={mode === "lote"} className={mode === "lote" ? "selected" : ""} onClick={() => switchMode("lote")}>Arquivo CSV</button>
          </div>
        </div>

        {mode === "individual" ? (
          <form className="customer-form" onSubmit={submitIndividual}>
            <div className="form-grid">
              <label>
                <span>Gênero</span>
                <select name="gender" value={form.gender} onChange={changeField} required>
                  <option value="">Selecione</option>
                  <option value="Female">Feminino</option>
                  <option value="Male">Masculino</option>
                </select>
              </label>
              <label>
                <span>Idade</span>
                <input name="age" type="number" min="20" step="1" placeholder="Ex.: 42" value={form.age} onChange={changeField} required />
                <small>Em anos</small>
              </label>
              <label>
                <span>Código da região</span>
                <input name="region_code" type="number" min="0" step="1" placeholder="Ex.: 28" value={form.region_code} onChange={changeField} required />
              </label>
              <label>
                <span>Canal histórico</span>
                <input name="policy_sales_channel" type="number" min="1" step="1" placeholder="Ex.: 26" value={form.policy_sales_channel} onChange={changeField} required />
                <small>Canal da apólice de saúde</small>
              </label>
              <label>
                <span>Já teve seguro veicular?</span>
                <select name="previously_insured" value={form.previously_insured} onChange={changeField} required>
                  <option value="">Selecione</option>
                  <option value="0">Não</option>
                  <option value="1">Sim</option>
                </select>
              </label>
              <label>
                <span>Prêmio anual de saúde</span>
                <input name="annual_premium" type="number" min="0" step="0.01" placeholder="Ex.: 32500.00" value={form.annual_premium} onChange={changeField} required />
                <small>Rupias indianas (INR)</small>
              </label>
              <label>
                <span>Tempo de relacionamento</span>
                <input name="vintage" type="number" min="0" step="1" placeholder="Ex.: 180" value={form.vintage} onChange={changeField} required />
                <small>Em dias</small>
              </label>
              <label>
                <span>Possui habilitação?</span>
                <select name="driving_license" value={form.driving_license} onChange={changeField} required>
                  <option value="">Selecione</option>
                  <option value="1">Sim</option>
                  <option value="0">Não</option>
                </select>
              </label>
              <label>
                <span>Idade do veículo</span>
                <select name="vehicle_age" value={form.vehicle_age} onChange={changeField} required>
                  <option value="">Selecione</option>
                  <option value="&lt; 1 Year">Menos de 1 ano</option>
                  <option value="1-2 Year">De 1 a 2 anos</option>
                  <option value="&gt; 2 Years">Mais de 2 anos</option>
                </select>
              </label>
              <label>
                <span>Dano declarado no veículo</span>
                <select name="vehicle_damage" value={form.vehicle_damage} onChange={changeField} required>
                  <option value="">Selecione</option>
                  <option value="No">Não</option>
                  <option value="Yes">Sim</option>
                </select>
              </label>
              <label className="optional-field">
                <span>Client ID <small>opcional</small></span>
                <input name="id" type="text" maxLength="128" placeholder="Identificador para conferência" value={form.id} onChange={changeField} />
              </label>
            </div>
            <div className="form-actions">
              <p>Os dados são enviados ao serviço local de pontuação.</p>
              <button className="primary-button" type="submit" disabled={busy}>
                {busy ? "Calculando..." : "Gerar pontuação"}
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </form>
        ) : (
          <form className="batch-form" onSubmit={submitBatch}>
            <div className="batch-instructions">
              <div className="upload-symbol" aria-hidden="true">
                <i className="nc-icon nc-cloud-upload-94" />
              </div>
              <div>
                <h4>Envie uma lista de clientes</h4>
                <p>CSV em UTF-8 com as 10 colunas do modelo. Você pode incluir <code>id</code> para identificar cada cliente.</p>
                <p>Limite: 2.000 registros e 2 MiB por arquivo.</p>
              </div>
            </div>
            <label className="file-drop">
              <input type="file" accept=".csv,text/csv" onChange={(event) => { setFile(event.target.files[0] || null); setResult(null); setError(""); }} />
              <span className="file-button">Escolher arquivo CSV</span>
              <span>{file ? file.name : "Nenhum arquivo selecionado"}</span>
            </label>
            <div className="batch-actions">
              <a href="/modelo.csv" className="text-link" download>Baixar modelo CSV</a>
              <button className="primary-button" type="submit" disabled={busy || !file}>
                {busy ? "Processando arquivo..." : "Pontuar lista"}
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </form>
        )}

        {error && <div className="form-alert" role="alert">{error}</div>}
      </section>

      {result && <RankedResults result={result} isBatch={result.batch} />}
    </div>
  );
}

export default Dashboard;
