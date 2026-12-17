# Etapa 08 — Plano de execução

**Estado:** Etapa 08 encerrada. O usuário validou a avaliação de desenvolvimento, a comparação com Learning to Rank e a escolha do XGBoost Classificador com Boruta para a Etapa 09.

**Notebook:** `notebooks/insurance_analysis.ipynb`. Editar e executar uma célula por vez pelo MCP. Manter imports em 0.0 e funções em 0.1. Registrar o aceite de cada subetapa antes de avançar.

| Ordem | Células e verificações | Estado |
|---|---|---|
| 08.01 | Optuna 5.1.0 confirmado no kernel e fixado nas dependências. Três folds estratificados e disjuntos verificados, com cortes de 4.000, 4.000 e 3.999. Nove hiperparâmetros, semente 2027, 24 tentativas TPE e uma referência, sem descarte antecipado. | Validada |
| 08.02 | Optuna concluiu 24 tentativas em 329,8 s. A tentativa 8 atingiu 41,3534% de Precision@k média, ante 41,2867% da referência. São 220 árvores de profundidade 6 contra 120 de profundidade 4, com 15,15 s contra 6,56 s nos folds. O usuário aceitou a referência para calibração. | Validada |
| 08.03 | MCP verificado e folds reconstituídos. Comparados 228.665 scores fora do ajuste com calibração cruzada nas metades de cada fold externo. Brier de 0,087223 no bruto, 0,087225 na sigmoide e 0,087357 na isotônica. Score bruto e limiar de 0,226979 aprovados. | Validada |
| 08.04 | Reajuste no treino completo com 21 colunas selecionadas. Validação reproduziu 1.694 interessados no top 4.000, com Precision@k de 42,35%, Brier de 0,087146 e F1 de 45,33% no limiar fixado de 0,226979. Configuração, regra comercial e limitações registradas. | Validada |
| 08.05 | LambdaMART com `rank:ndcg` comparado ao classificador nos três folds e na validação. Após corrigir o peso mínimo da folha para 0,01, Precision@k média de 38,15% nos folds e 38,65% na validação. O classificador obteve 41,29% e 42,35%, respectivamente. Cenário base a 20.000 tentativas: lucro simulado de R$ 164.100 e R$ 141.900, respectivamente para classificador e LambdaMART. Manter o classificador para o ranking. | Validada |

O ajuste final em treino e validação combinados, com calibração coerente e avaliação do teste, fica para a Etapa 09.
