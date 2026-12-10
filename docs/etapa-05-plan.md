# Etapa 05 — Plano de execução

**Estado:** Etapa 05 encerrada em 10/12/2026. O usuário validou a 05.5 e o encerramento ao solicitar o commit final e a continuidade para a Etapa 06.

**Notebook:** `notebooks/insurance_analysis.ipynb`. Editar, executar e conferir uma célula por vez pelo MCP do Jupyter.

| Ordem | Células e verificações | Estado |
|---|---|---|
| 05.1 | Manifesto reconciliado com os 381.109 IDs da fonte. Partições materializadas em 228.665, 76.222 e 76.222 registros. CSV de teste salvo, relido e conferido. Exclusão do Git verificada. | Validada |
| 05.2 | Ajuste de StandardScaler em `age`, `vintage` e `annual_premium` nos 228.665 registros de treino. Médias próximas de zero, desvios populacionais iguais a 1 e índices preservados. O usuário confirmou que `annual_premium` é o prêmio anual do seguro saúde em rupias indianas (INR). | Executada, aguardando validação |
| 05.3 | Comparação no treino de StandardScaler, RobustScaler e MinMaxScaler. Padronização inicial para KNN e regressão logística, escala original para árvores e RobustScaler como alternativa. | Validada |
| 05.4 | Ajuste no treino de dois pipelines com derivações e codificação. Ambos geram 149 atributos. ID e alvo foram excluídos das entradas. O caso sintético confirmou o tratamento de região e canal inéditos. | Validada |
| 05.5 | Validação transformada com os dois pipelines ajustados no treino. Ambos geraram 76.222 linhas e 149 atributos na ordem esperada, com valores finitos e equivalência individual e em lote nas dez linhas verificadas por pipeline. | Validada |

Registrar o aceite de cada subetapa antes de avançar e solicitar validação da Etapa 05 no encerramento.
