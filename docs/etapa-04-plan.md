# Etapa 04 — Plano de análise exploratória

**Objetivo:** entender o treino, avaliar cinco hipóteses e fundamentar atributos para as etapas posteriores.

**Especificação:** [Etapa 04](etapa-04-spec.md).

**Ferramentas:** notebook `notebooks/insurance_analysis.ipynb`, Python da `.venv`, MCP do Jupyter, pandas, matplotlib e scipy. Centralizar imports em `0.0` e funções documentadas em `0.1`.

## Preparação

- [x] Confirmar conexão MCP e kernel em uso na Etapa 03.
- [x] Reconciliar `dados_treino_03` com o manifesto e os 228.665 IDs de treino. Validação e teste ficaram fora do recorte.
- [x] Inserir a seção **Etapa 04 — Análise exploratória**, com objetivo, recorte e limitações.

## 04.01 — Univariada

- [x] Registrar limites exploratórios de 1,5 IQR calculados no treino, com contagens e ressalvas.
- [x] Examinar ausências e suporte e gerar histogramas e boxplots das três numéricas. O prêmio anual teve 6.138 valores acima do limite superior, 2,68% do treino.
- [x] Mostrar contagens completas e gráficos das categóricas e do alvo. Região e canal usam as dez classes mais frequentes e `Outras` no gráfico.
- [x] Reconciliar contagens, inspecionar gráficos e registrar achados no notebook via MCP.

## 04.02 — Bivariada

- [x] Registrar os critérios de suporte e incerteza antes de calcular: pelo menos 100 observações, dez interessados e dez não interessados por grupo; intervalo de Newcombe-Wilson de 95% para a diferença de proporções. Quando o intervalo incluir zero, a conclusão é inconclusiva. Para taxa de referência zero, a diferença relativa é indefinida.
- [x] Avaliar, uma hipótese por vez, as cinco prioridades da Etapa 03. Cada célula apresenta pergunta, contagens, taxas, diferença absoluta e relativa, intervalo e gráfico com suporte.
- [x] Registrar Verdadeira, Falsa ou Inconclusiva segundo a direção proposta. Reconciliar os denominadores com cada população elegível.
- [x] Consolidar as cinco respostas e solicitar validação da subetapa. As cinco foram verdadeiras no treino; a síntese e as limitações estão no notebook.

## 04.03 — Feature Engineering

- [x] Revisar os três candidatos: incorporar `sem_seguro_com_dano` e `faixa_etaria`, derivados de campos pré-ligação; manter `relacionamento_acima_mediana` pendente de evidência bivariada sobre `vintage`.
- [x] Acrescentar `criar_atributos_eda` em `0.1`, com docstring e comentários. Executada pelo MCP; casos válidos, ausentes, fora de domínio e independência do alvo passaram no teste sintético.
- [x] Construir `dados_treino_04` com 228.665 linhas e 14 colunas, preservando IDs e alvo. Os cortes de idade são fixos e nenhum limiar foi aprendido nesta subetapa.
- [x] Mostrar a tabela **Hipótese | Pergunta | Resposta | Justificativa | Relevância**, reconciliar com a 04.02 e solicitar validação da subetapa. Aceite pendente.

## 04.04 — Multivariada

- [x] Acrescentar `calcular_v_cramer_corrigido` em `0.1`, com docstring, correção de viés e retorno indefinido para variável constante. Testes sintéticos de associação perfeita e constante passaram.
- [x] Construir Pearson e Spearman para três numéricas e V de Cramér para nove categóricas do treino enriquecido, com heatmaps. ID e alvo foram excluídos; as matrizes são simétricas. Das 149 classes de canal, 72 têm menos de 30 clientes (588 clientes ao todo).
- [x] Examinar redundância entre os atributos derivados e suas origens. VIF exploratório da codificação numérica: `age` 23,95, `faixa_60+` 21,85 e `sem_seguro_com_dano` 14,67; região, canal e idade do veículo ficaram fora desse desenho.
- [x] Reconciliar as 228.665 linhas de treino, revisar gráficos e conclusões e solicitar validação da subetapa. Aceite pendente.

## Encerramento

- [x] Consolidar no notebook os achados do treino, decisões, limitações e pendências.
- [x] Registrar a validação da Etapa 04 antes de preparar a Etapa 05.

A EDA usou 228.665 clientes de treino, com 28.026 interessados. As cinco hipóteses receberam suporte no recorte. Os 6.138 valores altos de prêmio sinalizados via IQR foram preservados. Na preparação, reutilizar o manifesto e tratar região e canal como categorias. Na seleção, comparar os derivados com os campos de origem devido à redundância observada. As associações medem interesse declarado. A exploração anterior da base limita a independência do teste. Origem do prêmio e disponibilidade do canal antes da ligação seguem pendentes.

## Aprovações

| Decisão | Estado |
|---|---|
| Especificação e plano da Etapa 04 | Aprovados em 08/12/2026 |
| 04.01 — Univariada | Aprovada em 08/12/2026 |
| 04.02 — Bivariada | Aprovada pelo usuário ao solicitar continuidade do projeto após os ajustes da H3. |
| 04.03 — Feature Engineering | Aprovada pelo usuário antes do início da 04.04. |
| 04.04 — Multivariada | Aprovada em 10/12/2026 |
| Resultado e verificações da Etapa 04 | Encerramento autorizado em 10/12/2026 |
